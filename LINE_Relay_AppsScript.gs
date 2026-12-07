/**
 * CPF Daily Report -> LINE Messaging API + Google Drive Relay
 * วิธีใช้งาน (ครั้งเดียว):
 * 1. ไปที่ https://script.google.com/ -> New project
 * 2. ก๊อปปี้โค้ดไฟล์นี้ทั้งหมดไปวาง แล้วแก้ค่า CONFIG ด้านล่าง 3 จุด:
 *    - LINE_CHANNEL_ACCESS_TOKEN (จาก LINE Developers Console -> Messaging API)
 *    - DEFAULT_TARGET_ID (Group ID ของกลุ่ม LINE หรือ User ID — ถ้ายังไม่รู้ ดูวิธีหาในฟังก์ชัน doPost)
 *    - SHARED_SECRET (รหัสลับตั้งเอง ต้องตรงกับช่อง "รหัสลับเชื่อมต่อ" ในหน้าเว็บ CPF_Report_Dashboard.html)
 * 3. กด Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. ก๊อปปี้ Web app URL (ลงท้ายด้วย /exec) ไปวางในปุ่ม "ตั้งค่า LINE" บนหน้าเว็บ CPF_Report_Dashboard.html
 */

const CONFIG = {
  LINE_CHANNEL_ACCESS_TOKEN: "PUT_YOUR_LINE_CHANNEL_ACCESS_TOKEN_HERE",
  DEFAULT_TARGET_ID: "PUT_YOUR_LINE_GROUP_OR_USER_ID_HERE",
  DEFAULT_ONEDRIVE_URL: "", // ใส่ลิงก์แชร์โฟลเดอร์ OneDrive เมลบริษัท (หรือใส่จากหน้าเว็บ ตั้งค่า LINE ก็ได้)
  ONEDRIVE_BRIDGE_EMAIL: "PUT_YOUR_CPF_EMAIL_HERE", // ใส่เมลบริษัทของคุณ (เช่น name@company.com) เพื่อส่ง .xlsx เข้า Power Automate -> OneDrive อัตโนมัติ
  ONEDRIVE_EMAIL_SUBJECT: "[CPF-AUTO-XLSX]", // หัวข้อเมลสำหรับให้ Power Automate ดักจับ
  ONEDRIVE_LINK_SUBJECT: "[CPF-ONEDRIVE-LINK]", // หัวข้อเมลที่ Power Automate ส่งลิงก์ไฟล์ OneDrive กลับมา
  WAIT_ONEDRIVE_DOWNLOAD_LINK: false, // false = ส่งการ์ด 1 ปุ่ม "เปิดดูใน OneDrive" พร้อมรูป 1-6 ทันที (ไม่ต้องรอเมล Gmail)
  LIFF_SHARE_ID: "PUT_YOUR_LIFF_ID_HERE", // ใส่ LIFF ID สำหรับปุ่ม "แชร์ต่อให้แชทอื่น" (เช่น 2001234567-AbCdEfGh)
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

function buildXlsxFlexMessage_(title, filename, downloadUrl, viewUrl, oneDriveUrl) {
  const footerBtns = [];
  if (downloadUrl) {
    footerBtns.push({
      type: "button",
      style: "primary",
      color: "#0E6B47",
      action: { type: "uri", label: "ดาวน์โหลดไฟล์ .xlsx (7 ชีต)", uri: downloadUrl },
    });
  }
  if (oneDriveUrl) {
    footerBtns.push({
      type: "button",
      style: downloadUrl ? "secondary" : "primary",
      color: downloadUrl ? "#EAF3EF" : "#0E6B47",
      height: downloadUrl ? "sm" : undefined,
      action: { type: "uri", label: "เปิดดูใน OneDrive", uri: oneDriveUrl },
    });
  } else if (viewUrl || downloadUrl) {
    footerBtns.push({
      type: "button",
      style: "link",
      height: "sm",
      action: { type: "uri", label: "เปิดดูไฟล์ออนไลน์", uri: viewUrl || downloadUrl },
    });
  }

  // ปุ่ม "แชร์ต่อให้แชทอื่น" ผ่าน LINE LIFF Share Target Picker (แชร์การ์ด Flex ทั้งใบได้ทั้งมือถือและ PC)
  const shareTargetUrl = oneDriveUrl || viewUrl || downloadUrl || "";
  const liffId = (CONFIG.LIFF_SHARE_ID || "").trim();
  if (shareTargetUrl && liffId) {
    const shareUri =
      "https://liff.line.me/" + liffId +
      "?liffId=" + encodeURIComponent(liffId) +
      "&title=" + encodeURIComponent(title || "รายงานปริมาณการผลิตประจำวัน") +
      "&file=" + encodeURIComponent(filename || "ปริมาณผลิต.xlsx") +
      "&url=" + encodeURIComponent(shareTargetUrl);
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

  return {
    type: "flex",
    altText: "ดาวน์โหลดไฟล์ " + (filename || "ปริมาณผลิต.xlsx"),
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

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const body = JSON.parse(raw);

    // กรณีเป็น Webhook จาก LINE (เอาไว้ช่วยดู Group ID ตอนเชิญบอทเข้ากลุ่ม)
    if (body.events && Array.isArray(body.events)) {
      body.events.forEach(function (ev) {
        const src = ev.source || {};
        const gid = src.groupId || src.roomId || src.userId || "";
        if (gid) {
          Logger.log("LINE_SOURCE_ID: " + gid);
          // ถ้าพิมพ์คำว่า !groupid ในกลุ่ม บอทจะตอบ Group ID กลับมาให้ทันที
          if (ev.type === "message" && ev.message && ev.message.text === "!groupid" && ev.replyToken) {
            UrlFetchApp.fetch("https://api.line.me/v2/bot/message/reply", {
              method: "post",
              contentType: "application/json",
              headers: { Authorization: "Bearer " + CONFIG.LINE_CHANNEL_ACCESS_TOKEN },
              payload: JSON.stringify({
                replyToken: ev.replyToken,
                messages: [{ type: "text", text: "Group/User ID ของห้องนี้คือ:\n" + gid }],
              }),
              muteHttpExceptions: true,
            });
          }
        }
      });
      return jsonOut_({ ok: true });
    }

    // ตรวจสอบรหัสลับจากหน้าเว็บ CPF_Report_Dashboard.html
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
      // ใช้ Google Drive direct image URL ที่ LINE Messaging API ดึงแสดงได้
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

      // ถ้าตั้งค่า ONEDRIVE_BRIDGE_EMAIL ไว้ -> ส่งไฟล์แนบเข้าเมลบริษัทให้ Power Automate เซฟลง OneDrive อัตโนมัติ (ไม่เก็บ .xlsx บน Google Drive)
      const bridgeEmail = (CONFIG.ONEDRIVE_BRIDGE_EMAIL || "").trim();
      if (bridgeEmail && bridgeEmail.indexOf("PUT_YOUR_") !== 0 && bridgeEmail.indexOf("@") > 0) {
        MailApp.sendEmail({
          to: bridgeEmail,
          subject: (CONFIG.ONEDRIVE_EMAIL_SUBJECT || "[CPF-AUTO-XLSX]") + " " + fname,
          body: "Auto-uploaded CPF Report (7-sheet Pivot Excel): " + fname,
          attachments: [blob],
        });
        return jsonOut_({
          ok: true,
          mode: "onedrive_email_bridge",
          downloadUrl: "",
          viewUrl: "",
        });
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

    if (body.action === "push_line") {
      const targetId = (body.targetId && body.targetId.trim()) ? body.targetId.trim() : CONFIG.DEFAULT_TARGET_ID;
      if (!targetId || targetId.indexOf("PUT_YOUR_") === 0) {
        return jsonOut_({ ok: false, error: "ยังไม่ได้ตั้งค่า LINE Group ID / User ID" });
      }
      if (!CONFIG.LINE_CHANNEL_ACCESS_TOKEN || CONFIG.LINE_CHANNEL_ACCESS_TOKEN.indexOf("PUT_YOUR_") === 0) {
        return jsonOut_({ ok: false, error: "ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN ใน Apps Script" });
      }

      const imgs = (body.images || []).slice().sort(function (a, b) { return a.order - b.order; });
      const msgQueue = imgs.map(function (im) {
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
        // แบบ B: บันทึกข้อมูลรายงานล่าสุดไว้รอเมล [CPF-ONEDRIVE-LINK] จาก Power Automate (ส่งการ์ด 2 ปุ่มทีเดียวไม่ซ้ำ)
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

      // LINE Messaging API ส่งได้สูงสุด 5 ข้อความต่อ 1 push -> แบ่งส่งตามลำดับ 1..5 แล้วค่อย 6 + Flex Card
      for (var i = 0; i < msgQueue.length; i += 5) {
        pushLineMessages_(targetId, msgQueue.slice(i, i + 5));
        if (i + 5 < msgQueue.length) Utilities.sleep(400);
      }

      return jsonOut_({ ok: true, sentCount: msgQueue.length });
    }

    return jsonOut_({ ok: false, error: "Unknown action: " + body.action });
  } catch (err) {
    return jsonOut_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

/**
 * แบบ B: ตรวจจับเมล [CPF-ONEDRIVE-LINK] ที่ Power Automate ส่งกลับมาจาก OneDrive บริษัท
 * แล้วส่งการ์ด LINE ที่มีครบ 2 ปุ่ม (ดาวน์โหลดไฟล์ .xlsx ตรงจาก OneDrive + เปิดดูใน OneDrive)
 */
function checkOneDriveLinks() {
  const tag = CONFIG.ONEDRIVE_LINK_SUBJECT || "[CPF-ONEDRIVE-LINK]";
  const cleanTag = tag.replace(/[\[\]]/g, "").trim() || "CPF-ONEDRIVE-LINK";
  const threads = GmailApp.search('in:inbox "' + cleanTag + '"', 0, 5);
  Logger.log("checkOneDriveLinks: พบเมลใน Inbox = " + threads.length + " ฉบับ (ค้นหา: " + cleanTag + ")");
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
      if (!urlMatch) {
        Logger.log("ไม่พบ URL ในเมล: " + subj);
        continue;
      }

      const webUrl = urlMatch[0].replace(/[.,;)]+$/, "");
      const downloadUrl = webUrl + (webUrl.indexOf("?") >= 0 ? "&download=1" : "?download=1");
      const fname = subj.replace(tag, "").replace(cleanTag, "").trim() || meta.filename || "ปริมาณผลิต.xlsx";
      const targetId = (meta.targetId && meta.targetId.trim()) ? meta.targetId.trim() : CONFIG.DEFAULT_TARGET_ID;
      const title = meta.title || "รายงานปริมาณการผลิตประจำวัน";
      const oneDriveUrl = (meta.oneDriveUrl && meta.oneDriveUrl.trim()) ? meta.oneDriveUrl.trim() : (CONFIG.DEFAULT_ONEDRIVE_URL || "").trim() || webUrl;

      Logger.log("กำลังส่งการ์ด 2 ปุ่มเข้า LINE -> target=" + targetId + " file=" + fname + " downloadUrl=" + downloadUrl);
      if (targetId && targetId.indexOf("PUT_YOUR_") !== 0) {
        const flexMsg = buildXlsxFlexMessage_(title, fname, downloadUrl, webUrl, oneDriveUrl);
        pushLineMessages_(targetId, [flexMsg]);
        sent = true;
      } else {
        Logger.log("ข้ามการส่ง: ยังไม่ได้ตั้งค่า DEFAULT_TARGET_ID");
      }
      msg.markRead();
    }
    if (sent) {
      thread.moveToTrash();
      Logger.log("ส่งการ์ดเข้า LINE และย้ายเมลลงถังขยะเรียบร้อย!");
    }
  }
}

/**
 * รันฟังก์ชันนี้ 1 ครั้งในหน้า Google Apps Script (กด Run)
 * เพื่อขอสิทธิ์อ่าน Gmail และตั้ง Trigger ให้ checkOneDriveLinks ทำงานอัตโนมัติทุก 1 นาที
 */
function setupOneDriveLinkTrigger() {
  // ลบ Trigger เดิมของ checkOneDriveLinks (กันซ้ำ)
  const existing = ScriptApp.getProjectTriggers();
  for (var i = 0; i < existing.length; i++) {
    if (existing[i].getHandlerFunction() === "checkOneDriveLinks") {
      ScriptApp.deleteTrigger(existing[i]);
    }
  }
  // ขอสิทธิ์ Gmail + สร้าง Trigger ทุก 1 นาที
  GmailApp.search("in:inbox", 0, 1);
  ScriptApp.newTrigger("checkOneDriveLinks").timeBased().everyMinutes(1).create();
  Logger.log("ตั้งค่า Trigger checkOneDriveLinks (ทุก 1 นาที) สำเร็จ!");
}
