/**
 * PRW Daily Report -> LINE Messaging API + Google Drive Relay (v11: Multi-Room + Carousel + Free !ส่ง Queue)
 * วิธีใช้งาน (ครั้งเดียว):
 * 1. ไปที่ https://script.google.com/ -> New project
 * 2. ก๊อปปี้โค้ดไฟล์นี้ทั้งหมดไปวาง แล้วแก้ค่า CONFIG ด้านล่าง:
 *    - LINE_CHANNEL_ACCESS_TOKEN (จาก LINE Developers Console -> Messaging API)
 *    - DEFAULT_TARGET_ID (Group ID ของกลุ่ม LINE หรือ User ID — พิมพ์ !groupid ในกลุ่มเพื่อดู)
 *    - LIFF_SHARE_ID (LIFF ID สำหรับปุ่มแชร์ต่อ)
 *    - SHARED_SECRET (รหัสลับตั้งเอง ต้องตรงกับช่อง "รหัสลับเชื่อมต่อ" ในหน้าเว็บ PRW_Report_Dashboard_v11.html)
 * 3. กด Deploy -> Manage deployments -> Edit -> New version -> Deploy
 *    - Execute as: Me | Who has access: Anyone
 */

const CONFIG = {
  LINE_CHANNEL_ACCESS_TOKEN: "PUT_YOUR_LINE_CHANNEL_ACCESS_TOKEN_HERE",
  DEFAULT_TARGET_ID: "PUT_YOUR_LINE_GROUP_OR_USER_ID_HERE",
  DEFAULT_ONEDRIVE_URL: "",
  ONEDRIVE_BRIDGE_EMAIL: "PUT_YOUR_CPF_EMAIL_HERE",
  ONEDRIVE_EMAIL_SUBJECT: "[CPF-AUTO-XLSX]",
  ONEDRIVE_LINK_SUBJECT: "[CPF-ONEDRIVE-LINK]",
  WAIT_ONEDRIVE_DOWNLOAD_LINK: false,
  LIFF_SHARE_ID: "PUT_YOUR_LIFF_ID_HERE",
  SHARED_SECRET: "change-this-secret",
  DRIVE_FOLDER_NAME: "CPF_Daily_Reports",
};

function getOrCreateFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function getBatchFolder_(batchId) {
  const root = getOrCreateFolder_(DriveApp.getRootFolder(), CONFIG.DRIVE_FOLDER_NAME);
  const dateStr = Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyy-MM-dd");
  const dayFolder = getOrCreateFolder_(root, dateStr);
  return batchId ? getOrCreateFolder_(dayFolder, batchId) : dayFolder;
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function pushLineMessages_(targetId, messages) {
  const resp = UrlFetchApp.fetch("https://api.line.me/v2/bot/message/push", {
    method: "post",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + CONFIG.LINE_CHANNEL_ACCESS_TOKEN },
    payload: JSON.stringify({ to: targetId, messages: messages }),
    muteHttpExceptions: true,
  });
  const code = resp.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error("LINE API error (" + code + "): " + resp.getContentText());
  }
}

function replyLineMessages_(replyToken, messages) {
  const resp = UrlFetchApp.fetch("https://api.line.me/v2/bot/message/reply", {
    method: "post",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + CONFIG.LINE_CHANNEL_ACCESS_TOKEN },
    payload: JSON.stringify({ replyToken: replyToken, messages: messages }),
    muteHttpExceptions: true,
  });
  const code = resp.getResponseCode();
  if (code < 200 || code >= 300) {
    Logger.log("LINE Reply error (" + code + "): " + resp.getContentText());
  }
}

function buildXlsxFlexMessage_(title, filename, downloadUrl, viewUrl, oneDriveUrl) {
  const LIFF_SHARE_ID = (CONFIG.LIFF_SHARE_ID || "").trim();
  const footerBtns = [];
  const targetUrl = oneDriveUrl || viewUrl || downloadUrl || "";

  if (targetUrl) {
    footerBtns.push({
      type: "button",
      style: "primary",
      color: "#0E6B47",
      action: { type: "uri", label: "เปิดดูใน OneDrive", uri: targetUrl },
    });

    if (LIFF_SHARE_ID && LIFF_SHARE_ID.indexOf("PUT_YOUR_") !== 0) {
      const shareUri =
        "https://liff.line.me/" + LIFF_SHARE_ID +
        "?liffId=" + encodeURIComponent(LIFF_SHARE_ID) +
        "&title=" + encodeURIComponent(title || "รายงานปริมาณการผลิตประจำวัน") +
        "&file=" + encodeURIComponent(filename || "ปริมาณผลิต.xlsx") +
        "&url=" + encodeURIComponent(targetUrl);

      if (shareUri.length <= 1000) {
        footerBtns.push({
          type: "button",
          style: "secondary",
          color: "#EAF3EF",
          height: "sm",
          action: { type: "uri", label: "แชร์ต่อให้แชทอื่น", uri: shareUri },
        });
      }
    }
  }

  return {
    type: "flex",
    altText: "รายงาน " + (filename || "ปริมาณผลิต.xlsx"),
    contents: {
      type: "bubble",
      size: "kilo",
      body: {
        type: "box",
        layout: "vertical",
        spacing: "sm",
        contents: [
          { type: "text", text: title || "รายงานปริมาณการผลิตประจำวัน", weight: "bold", size: "md", color: "#1A2420", wrap: true },
          { type: "text", text: "ไฟล์ Excel (7 ชีต Pivot ฟิลเตอร์ได้): " + (filename || "ปริมาณผลิต.xlsx"), size: "xs", color: "#63736C", wrap: true },
        ],
      },
      footer: {
        type: "box",
        layout: "vertical",
        spacing: "sm",
        contents: footerBtns,
      },
    },
  };
}

function buildLineMessageQueue_(body, targetId) {
  const imgs = (body.images || []).slice().sort(function (a, b) { return a.order - b.order; });
  const msgQueue = (body.sendMode === "carousel" && imgs.length > 0)
    ? buildFlexCarouselMessages_(body.title, imgs)
    : imgs.map(function (im) {
        return {
          type: "image",
          originalContentUrl: im.url,
          previewImageUrl: im.url,
        };
      });

  const oneDriveUrl = (body.xlsx && body.xlsx.oneDriveUrl) ? body.xlsx.oneDriveUrl.trim() : (CONFIG.DEFAULT_ONEDRIVE_URL || "").trim();
  const bridgeEmail = (CONFIG.ONEDRIVE_BRIDGE_EMAIL || "").trim();
  const isBridgeMode = bridgeEmail && bridgeEmail.indexOf("PUT_YOUR_") !== 0 && bridgeEmail.indexOf("@") > 0;

  if (body.xlsx && isBridgeMode && CONFIG.WAIT_ONEDRIVE_DOWNLOAD_LINK && !body.xlsx.downloadUrl) {
    PropertiesService.getScriptProperties().setProperty("LAST_REPORT_META", JSON.stringify({
      targetId: targetId,
      title: body.title || "รายงานปริมาณการผลิตประจำวัน",
      filename: body.xlsx.filename || "ปริมาณผลิต.xlsx",
      oneDriveUrl: oneDriveUrl,
      savedAt: new Date().toISOString(),
    }));
  } else if (body.xlsx && (body.xlsx.downloadUrl || oneDriveUrl)) {
    msgQueue.push(buildXlsxFlexMessage_(
      body.title,
      body.xlsx.filename,
      body.xlsx.downloadUrl,
      body.xlsx.viewUrl,
      oneDriveUrl
    ));
  }
  return msgQueue;
}

function buildQueueNextButtonMessage_(restCount) {
  return {
    type: "flex",
    altText: "กดเพื่อส่งรายงานส่วนที่เหลือ (" + restCount + " รายการ)",
    contents: {
      type: "bubble",
      size: "kilo",
      body: {
        type: "box",
        layout: "vertical",
        paddingAll: "10px",
        contents: [
          {
            type: "button",
            style: "primary",
            color: "#0E6B47",
            height: "sm",
            action: {
              type: "postback",
              label: "ส่งรายงานส่วนที่เหลือ (" + restCount + " รายการ)",
              data: "PRW_QUEUE_NEXT",
            },
          },
        ],
      },
    },
  };
}

function handleQueueReplyCommand_(gid, replyToken, isPostback) {
  const props = PropertiesService.getScriptProperties();
  var key = "LINE_QUEUE_" + gid;
  var raw = props.getProperty(key);
  if (!raw) {
    // Fallback เผื่อฝากคิวไว้โดยไม่ได้ระบุ Group ID เฉพาะห้อง
    const latestRaw = props.getProperty("LINE_QUEUE_LATEST");
    if (latestRaw) {
      try {
        const parsed = JSON.parse(latestRaw);
        if (!parsed.targetId || parsed.targetId === gid) {
          key = "LINE_QUEUE_LATEST";
          raw = latestRaw;
        }
      } catch (_) {}
    }
  }
  if (!raw) {
    // ถ้าเป็นการกดปุ่ม Postback ซ้ำหลังส่งครบแล้ว ให้เงียบสนิทไม่ส่งข้อความรกกลุ่ม
    if (!isPostback) {
      replyLineMessages_(replyToken, [{ type: "text", text: "ยังไม่มีรายงานที่ฝากคิวไว้สำหรับห้องนี้ครับ (กดส่งจากหน้าเว็บก่อนนะครับ)" }]);
    }
    return;
  }

  var q;
  try { q = JSON.parse(raw); } catch (_) { props.deleteProperty(key); return; }
  const remaining = Array.isArray(q.remaining) ? q.remaining : [];
  if (!remaining.length) {
    props.deleteProperty(key);
    if (!isPostback) {
      replyLineMessages_(replyToken, [{ type: "text", text: "ส่งรายงานในคิวครบเรียบร้อยแล้วครับ" }]);
    }
    return;
  }

  // LINE Reply API ส่งได้สูงสุด 5 ข้อความต่อ 1 ครั้ง (ฟรี 100%!)
  // ถ้าเหลือ > 5 รายการ: ส่ง 4 รายการ + ปุ่ม Postback สีเขียว (กดได้ทั้ง LINE PC และมือถือ ไม่ขึ้นข้อความคั่น)
  var batch;
  var nextRemaining;
  if (remaining.length > 5) {
    batch = remaining.slice(0, 4);
    nextRemaining = remaining.slice(4);
    batch.push(buildQueueNextButtonMessage_(nextRemaining.length));
  } else {
    batch = remaining;
    nextRemaining = [];
  }
  replyLineMessages_(replyToken, batch);

  if (nextRemaining.length > 0) {
    q.remaining = nextRemaining;
    props.setProperty(key, JSON.stringify(q));
  } else {
    props.deleteProperty(key);
    if (key !== "LINE_QUEUE_LATEST") {
      try {
        const lr = props.getProperty("LINE_QUEUE_LATEST");
        if (lr && JSON.parse(lr).targetId === gid) props.deleteProperty("LINE_QUEUE_LATEST");
      } catch (_) {}
    }
  }
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const body = JSON.parse(raw);

    // Webhook จาก LINE (รองรับ !groupid, !ปริมาณการผลิต, !ส่ง และปุ่ม Postback ส่งส่วนที่เหลือ)
    if (body.events && Array.isArray(body.events)) {
      body.events.forEach(function (ev) {
        const src = ev.source || {};
        const gid = src.groupId || src.roomId || src.userId || "";
        if (!gid || !ev.replyToken) return;
        if (ev.type === "postback" && ev.postback && ev.postback.data === "PRW_QUEUE_NEXT") {
          handleQueueReplyCommand_(gid, ev.replyToken, true);
          return;
        }
        if (ev.type === "message" && ev.message) {
          const txt = String(ev.message.text || "").trim();
          if (txt === "!groupid") {
            replyLineMessages_(ev.replyToken, [{ type: "text", text: "Group/User ID ของห้องนี้คือ:\n" + gid }]);
          } else if (txt === "!ปริมาณการผลิต" || txt === "!ส่ง") {
            handleQueueReplyCommand_(gid, ev.replyToken, false);
          }
        }
      });
      return jsonOut_({ ok: true });
    }

    if (CONFIG.SHARED_SECRET && body.secret !== CONFIG.SHARED_SECRET) {
      return jsonOut_({ ok: false, error: "รหัสลับ (Shared Secret) ไม่ถูกต้อง" });
    }

    if (body.action === "upload_image") {
      const folder = getBatchFolder_(body.batchId);
      const bytes = Utilities.base64Decode(body.base64);
      const blob = Utilities.newBlob(bytes, body.mimeType || "image/jpeg", body.filename || ("report_" + body.order + ".jpg"));
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      const fileId = file.getId();
      const imageUrl = "https://lh3.googleusercontent.com/d/" + fileId + "=w2048";
      return jsonOut_({ ok: true, fileId: fileId, imageUrl: imageUrl });
    }

    if (body.action === "upload_xlsx") {
      const bytes = Utilities.base64Decode(body.base64);
      const fname = body.filename || "ปริมาณผลิต.xlsx";
      const blob = Utilities.newBlob(
        bytes,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        fname
      );

      const bridgeEmail = (CONFIG.ONEDRIVE_BRIDGE_EMAIL || "").trim();
      if (bridgeEmail && bridgeEmail.indexOf("PUT_YOUR_") !== 0 && bridgeEmail.indexOf("@") > 0) {
        MailApp.sendEmail({
          to: bridgeEmail,
          subject: (CONFIG.ONEDRIVE_EMAIL_SUBJECT || "[CPF-AUTO-XLSX]") + " " + fname,
          body: "Auto-uploaded CPF Report (7-sheet Pivot Excel): " + fname,
          attachments: [blob],
        });
        return jsonOut_({ ok: true, mode: "onedrive_email_bridge", downloadUrl: "", viewUrl: "" });
      }

      const folder = getBatchFolder_(body.batchId);
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      const fileId = file.getId();
      return jsonOut_({
        ok: true,
        fileId: fileId,
        downloadUrl: "https://drive.google.com/uc?export=download&id=" + fileId,
        viewUrl: "https://drive.google.com/file/d/" + fileId + "/view?usp=sharing",
      });
    }

    // ฝากคิวรอคำสั่ง !ส่ง (ใช้ Reply API ฟรี 100% ไม่เสียโควต้า Push รายเดือน!)
    if (body.action === "queue_line") {
      const rawTarget = (body.targetId && body.targetId.trim()) ? body.targetId.trim() : CONFIG.DEFAULT_TARGET_ID;
      const targetId = (rawTarget && rawTarget.indexOf("PUT_YOUR_") !== 0) ? rawTarget : "";
      const msgQueue = buildLineMessageQueue_(body, targetId);
      const payload = JSON.stringify({
        targetId: targetId,
        title: body.title || "รายงานปริมาณการผลิตประจำวัน",
        remaining: msgQueue,
        total: msgQueue.length,
        savedAt: new Date().toISOString(),
      });
      const props = PropertiesService.getScriptProperties();
      if (targetId) props.setProperty("LINE_QUEUE_" + targetId, payload);
      props.setProperty("LINE_QUEUE_LATEST", payload);
      return jsonOut_({
        ok: true,
        queuedCount: msgQueue.length,
        repliesNeeded: Math.ceil(msgQueue.length / 5),
      });
    }

    if (body.action === "push_line") {
      const targetId = (body.targetId && body.targetId.trim()) ? body.targetId.trim() : CONFIG.DEFAULT_TARGET_ID;
      if (!targetId || targetId.indexOf("PUT_YOUR_") === 0) {
        return jsonOut_({ ok: false, error: "ยังไม่ได้ตั้งค่า LINE Group ID / User ID" });
      }
      if (!CONFIG.LINE_CHANNEL_ACCESS_TOKEN || CONFIG.LINE_CHANNEL_ACCESS_TOKEN.indexOf("PUT_YOUR_") === 0) {
        return jsonOut_({ ok: false, error: "ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN ใน Apps Script" });
      }

      const msgQueue = buildLineMessageQueue_(body, targetId);
      for (var i = 0; i < msgQueue.length; i += 5) {
        try {
          pushLineMessages_(targetId, msgQueue.slice(i, i + 5));
        } catch (pushErr) {
          const errMsg = pushErr && pushErr.message ? pushErr.message : String(pushErr);
          if (errMsg.indexOf("(429)") >= 0 || errMsg.toLowerCase().indexOf("monthly limit") >= 0) {
            // โควต้า Push รายเดือนเต็ม -> ฝากคิวข้อความที่เหลือทั้งหมดไว้รอคำสั่ง !ส่ง (Reply API ฟรี 100%) อัตโนมัติ!
            const remaining = msgQueue.slice(i);
            const payload = JSON.stringify({
              targetId: targetId,
              title: body.title || "รายงานปริมาณการผลิตประจำวัน",
              remaining: remaining,
              total: remaining.length,
              savedAt: new Date().toISOString(),
            });
            const props = PropertiesService.getScriptProperties();
            props.setProperty("LINE_QUEUE_" + targetId, payload);
            props.setProperty("LINE_QUEUE_LATEST", payload);
            return jsonOut_({
              ok: true,
              queuedFallback: true,
              queuedCount: remaining.length,
              repliesNeeded: Math.ceil(remaining.length / 5),
              message: "โควต้าส่งอัตโนมัติรายเดือนเต็มแล้ว — ฝากคิวรอ !ส่ง ให้อัตโนมัติเรียบร้อย",
            });
          }
          throw pushErr;
        }
        if (i + 5 < msgQueue.length) Utilities.sleep(400);
      }

      return jsonOut_({ ok: true, sentCount: msgQueue.length });
    }

    return jsonOut_({ ok: false, error: "Unknown action: " + body.action });
  } catch (err) {
    return jsonOut_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

function checkOneDriveLinks() {
  const tag = CONFIG.ONEDRIVE_LINK_SUBJECT || "[CPF-ONEDRIVE-LINK]";
  const cleanTag = tag.replace(/[\[\]]/g, "").trim() || "CPF-ONEDRIVE-LINK";
  const threads = GmailApp.search('in:inbox "' + cleanTag + '"', 0, 5);
  if (!threads.length) return;

  var meta = {};
  try {
    const rawMeta = PropertiesService.getScriptProperties().getProperty("LAST_REPORT_META");
    if (rawMeta) meta = JSON.parse(rawMeta);
  } catch (_) {}

  for (var t = 0; t < threads.length; t++) {
    const thread = threads[t];
    const msgs = thread.getMessages();
    var sent = false;
    for (var m = 0; m < msgs.length; m++) {
      const msg = msgs[m];
      const subj = msg.getSubject() || "";
      const combined = ((msg.getPlainBody() || "") + "\n" + (msg.getBody() || "")).replace(/&amp;/g, "&");
      const urlMatch =
        combined.match(/https?:\/\/[^\s<>"']*sharepoint\.com[^\s<>"']*/i) ||
        combined.match(/https?:\/\/[^\s<>"']*1drv\.ms[^\s<>"']*/i) ||
        combined.match(/https?:\/\/[^\s<>"']+/i);
      if (!urlMatch) continue;

      const webUrl = urlMatch[0].replace(/[.,;)]+$/, "");
      const downloadUrl = webUrl + (webUrl.indexOf("?") >= 0 ? "&download=1" : "?download=1");
      const fname = subj.replace(tag, "").replace(cleanTag, "").trim() || meta.filename || "ปริมาณผลิต.xlsx";
      const targetId = (meta.targetId && meta.targetId.trim()) ? meta.targetId.trim() : CONFIG.DEFAULT_TARGET_ID;
      const title = meta.title || "รายงานปริมาณการผลิตประจำวัน";
      const oneDriveUrl = (meta.oneDriveUrl && meta.oneDriveUrl.trim()) ? meta.oneDriveUrl.trim() : (CONFIG.DEFAULT_ONEDRIVE_URL || "").trim() || webUrl;

      if (targetId && targetId.indexOf("PUT_YOUR_") !== 0) {
        const flexMsg = buildXlsxFlexMessage_(title, fname, downloadUrl, webUrl, oneDriveUrl);
        pushLineMessages_(targetId, [flexMsg]);
        sent = true;
      }
      msg.markRead();
    }
    if (sent) thread.moveToTrash();
  }
}

function setupOneDriveLinkTrigger() {
  const existing = ScriptApp.getProjectTriggers();
  for (var i = 0; i < existing.length; i++) {
    if (existing[i].getHandlerFunction() === "checkOneDriveLinks") {
      ScriptApp.deleteTrigger(existing[i]);
    }
  }
  GmailApp.search("in:inbox", 0, 1);
  ScriptApp.newTrigger("checkOneDriveLinks").timeBased().everyMinutes(1).create();
  Logger.log("ตั้งค่า Trigger checkOneDriveLinks (ทุก 1 นาที) สำเร็จ!");
}

function buildFlexCarouselMessages_(title, images) {
  const total = images.length;
  const flexMessages = [];
  for (var start = 0; start < total; start += 12) {
    const slice = images.slice(start, start + 12);
    const bubbles = slice.map(function (im, idx) {
      const seq = start + idx + 1;
      const caption = im.caption || ("รูปที่ " + seq);
      return {
        type: "bubble",
        size: "mega",
        hero: {
          type: "image",
          url: im.url,
          size: "full",
          aspectRatio: "16:10",
          aspectMode: "fit",
          backgroundColor: "#FFFFFF",
          action: { type: "uri", label: "ดูรูปเต็ม", uri: im.url },
        },
        body: {
          type: "box",
          layout: "vertical",
          spacing: "xs",
          paddingAll: "12px",
          backgroundColor: "#F8FAF9",
          contents: [
            { type: "text", text: "รูปที่ " + seq + " / " + total, size: "xs", color: "#0E6B47", weight: "bold" },
            { type: "text", text: caption, size: "sm", weight: "bold", color: "#1A2420", wrap: true },
          ],
        },
        footer: {
          type: "box",
          layout: "vertical",
          paddingAll: "10px",
          backgroundColor: "#FFFFFF",
          contents: [
            {
              type: "button",
              style: "primary",
              color: "#0E6B47",
              height: "sm",
              action: { type: "uri", label: "เปิดดูรูปเต็ม (HD)", uri: im.url },
            },
          ],
        },
      };
    });
    flexMessages.push({
      type: "flex",
      altText: String((title || "รายงานประจำวัน") + " (" + total + " รูป)").slice(0, 400),
      contents: { type: "carousel", contents: bubbles },
    });
  }
  return flexMessages;
}
