import { explain } from "./vision.js";
const $ = (id) => document.getElementById(id);
const icons = {
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  cam: "M3 6h4l2-3h6l2 3h4q1 0 1 2v11q0 1-2 1H4q-2 0-2-2V8q0-2 1-2M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  image:
    "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 18l5-5 3 3 5-6 5 6M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
  volume: "M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14",
  bookmark: "M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z",
  expand: "M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6",
  ask: "M21 13a7 7 0 0 1-7 7H9l-6 2 1.4-5A9.5 9.5 0 1 1 21 13M10 9a2.2 2.2 0 1 1 3.2 2L12 12v1M12 16h.01",
  target: "M21 12a9 9 0 1 1-9-9M16 12a4 4 0 1 1-4-4M12 12l9-9M17 3v4h4",
  scan: "M3 8V5q0-2 2-2h3M16 3h3q2 0 2 2v3M21 16v3q0 2-2 2h-3M8 21H5q-2 0-2-2v-3M2 12h20",
  close: "M6 6l12 12M6 18L18 6",
  back: "M10 5l-7 7 7 7M3 12h18",
};
const el = (tag, text) => {
  let n = document.createElement(tag);
  if (text != null) n.textContent = text;
  return n;
};
function button(text, click) {
  let b = el("button", text);
  b.onclick = click;
  return b;
}
function title(id, text) {
  $(id).title = text;
  $(id).setAttribute("aria-label", text);
}
let lang =
  localStorage.getItem("lang") ||
  (navigator.language.startsWith("vi") ? "vi" : "en");
const t = (en, vi) => (lang === "vi" ? vi : en);
const frog = "./frog.jpg";
function sample() {
  return {
    title: t("Red-eyed tree frog", "Ếch cây mắt đỏ"),
    summary: t(
      "Look at how the frog folds its legs. At rest, it can tuck its brightest colors under a leaf-green back.",
      "Hãy nhìn cách chú ếch gập chân. Khi nghỉ, nó có thể giấu những mảng màu rực rỡ dưới tấm lưng xanh như lá.",
    ),
    clues: [
      {
        x: 33,
        y: 29,
        label: t("Eyes", "Mắt"),
        why: t(
          "A vertical pupil sits in a bright red iris. In dim light, the pupil opens wider to let in more light as the frog hunts at night.",
          "Đồng tử dọc nằm giữa mống mắt đỏ rực. Trong bóng tối, đồng tử mở rộng để đón thêm ánh sáng khi ếch săn mồi.",
        ),
      },
      {
        x: 59,
        y: 51,
        label: t("Stripes", "Sọc"),
        why: t(
          "Blue bars run along the sides. When the frog pulls its legs close, they cover these colors and help it blend into the leaf.",
          "Khi ếch thu chân sát người, chân che các sọc xanh ở hai bên sườn, giúp ếch hòa vào màu lá.",
        ),
      },
      {
        x: 35,
        y: 69,
        label: t("Toe pads", "Đệm ngón"),
        why: t(
          "Each orange toe ends in a wide disc. A thin film of moisture helps the pad grip the leaf, even when the surface tilts.",
          "Mỗi đầu ngón chân màu cam có một đĩa rộng. Lớp ẩm mỏng giúp đệm ngón bám vào lá ngay cả khi lá nghiêng.",
        ),
      },
    ],
    quiz: {
      question: t(
        "Which part keeps the frog from slipping on a steep leaf?",
        "Bộ phận nào giúp ếch không bị trượt trên lá nghiêng?",
      ),
      answer: 3,
      why: t(
        "The broad toe pads give the frog more contact with the leaf.",
        "Đệm ngón rộng làm tăng diện tích tiếp xúc với lá.",
      ),
    },
  };
}
let photo = frog,
  notes = sample(),
  selected = 0,
  quizzing = false,
  editing = false,
  point,
  request,
  stream,
  savedId;
function translate() {
  document.documentElement.lang = lang;
  document
    .querySelectorAll("[data-t]")
    .forEach((n) => (n.textContent = t(...n.dataset.t.split("|"))));
  document.querySelectorAll("[data-i]").forEach((n) => {
    if (!n.querySelector("svg"))
      n.insertAdjacentHTML(
        "afterbegin",
        '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
          icons[n.dataset.i] +
          '"/></svg>',
      );
  });
  $("language").querySelector("span").textContent = lang.toUpperCase();
  title("language", t("Tiếng Việt", "English"));
  title("journal", t("Open fieldbook", "Mở sổ tay"));
  title("full", t("Enlarge photo", "Phóng to"));
  title("listen", t("Read aloud", "Đọc to"));
  $("question").placeholder = t(
    "What are you curious about? (optional)",
    "Bạn muốn tìm hiểu gì? (không bắt buộc)",
  );
  cost();
}
function cost() {
  $("cost").textContent =
    ($("connect").apiKey
      ? ""
      : t("Connect above to continue. ", "Nhấn Connect ở trên để tiếp tục. ")) +
    t(
      "Only Explain photo sends this image and question to Pollinations. Each request uses your credits.",
      "Chỉ nút Giải thích ảnh mới gửi ảnh và câu hỏi tới Pollinations. Mỗi lượt dùng tín dụng của bạn.",
    );
}
$("connect").addEventListener("change", () => {
  cost();
  $("status").textContent = "";
});
function stop() {
  window.speechSynthesis?.cancel();
  $("listen").classList.remove("selected");
}
function cancel() {
  request?.abort();
  request = null;
  $("send").disabled = false;
  $("status").textContent = "";
}
function load(src, data, id) {
  cancel();
  stop();
  photo = src;
  notes = data;
  savedId = id;
  point = null;
  selected = 0;
  quizzing = false;
  editing = !data;
  $("photo").src = src;
  $("question").value = "";
  render();
}
function position() {
  const im = $("photo"),
    w = im.clientWidth,
    h = im.clientHeight;
  if (!im.naturalWidth || !w) return;
  const scale = Math.min(w / im.naturalWidth, h / im.naturalHeight);
  const width = im.naturalWidth * scale,
    height = im.naturalHeight * scale;
  Object.assign($("markers").style, {
    width: width + "px",
    height: height + "px",
    left: (w - width) / 2 + "px",
    top: (h - height) / 2 + "px",
  });
}
new ResizeObserver(position).observe($("photo"));
$("photo").onload = position;
function pin(c, i) {
  const p = button(i + 1, () => choose(i));
  p.className = "pin" + (i === selected && !quizzing ? " selected" : "");
  p.setAttribute("aria-label", i + 1 + " " + c.label);
  p.style.left = Math.min(94, Math.max(6, c.x)) + "%";
  p.style.top = Math.min(92, Math.max(8, c.y)) + "%";
  $("markers").append(p);
  return p;
}
function render() {
  stop();
  $("notes").hidden = editing;
  $("form").hidden = !editing;
  $("photo").alt = notes?.title || t("Selected photo", "Ảnh đã chọn");
  $("photo").style.cursor = editing ? "crosshair" : "default";
  $("stamp").textContent =
    photo === frog && !notes?.ai
      ? t("Sample photo", "Ảnh mẫu")
      : editing
        ? t("Select a detail", "Chọn chi tiết")
        : t("AI field notes", "Ghi chú AI");
  $("markers").replaceChildren();
  position();
  if (editing) {
    $("clear").hidden = !point;
    if (point) {
      const p = pin({ ...point, label: "" }, 0);
      p.className = "pin focus";
      p.textContent = "";
      p.disabled = true;
    }
    return;
  }
  title(
    "save",
    savedId
      ? t("Saved in fieldbook", "Đã lưu trong sổ")
      : t("Save on this device", "Lưu trên thiết bị"),
  );
  $("save").classList.toggle("selected", !!savedId);
  $("subject").textContent = notes.title;
  $("summary").textContent = notes.summary;
  $("tabs").replaceChildren();
  notes.clues.forEach((c, i) => {
    pin(c, i);
    const b = button(c.label, () => choose(i));
    b.prepend(el("b", i + 1));
    b.classList.toggle("selected", i === selected && !quizzing);
    b.setAttribute("aria-pressed", String(i === selected && !quizzing));
    $("tabs").append(b);
  });
  const d = $("detail");
  d.replaceChildren(
    el(
      "strong",
      quizzing
        ? t("Find it in the photo", "Tìm trên ảnh")
        : notes.clues[selected].label,
    ),
    quizzing ? notes.quiz.question : notes.clues[selected].why,
  );
  $("quiz").querySelector("span").textContent = quizzing
    ? t("End quiz", "Kết thúc")
    : t("Try the quiz", "Thử sức");
}
function choose(i) {
  if (quizzing) {
    if (i + 1 !== notes.quiz.answer) {
      $("detail").replaceChildren(
        el("strong", t("Try another marker", "Thử điểm khác")),
        notes.quiz.question,
      );
      return;
    }
    selected = i;
    quizzing = false;
    render();
    $("detail").replaceChildren(
      el("strong", t("Correct! ", "Chính xác! ") + notes.clues[i].label),
      notes.quiz.why,
    );
  } else {
    selected = i;
    render();
  }
}
$("quiz").onclick = () => {
  quizzing = !quizzing;
  render();
};
$("language").onclick = () => {
  lang = lang === "vi" ? "en" : "vi";
  localStorage.setItem("lang", lang);
  translate();
  if (photo === frog && !notes?.ai) notes = sample();
  render();
};
$("demo").onclick = () => load(frog, sample());
$("ask").onclick = () => {
  editing = true;
  point = null;
  render();
};
$("back").onclick = () => {
  cancel();
  if (!notes) return load(frog, sample());
  editing = false;
  render();
};
$("clear").onclick = () => {
  point = null;
  render();
};
$("photo").onclick = (e) => {
  if (!editing) return;
  const r = $("markers").getBoundingClientRect();
  const x = (100 * (e.clientX - r.left)) / r.width,
    y = (100 * (e.clientY - r.top)) / r.height;
  if (x >= 0 && x <= 100 && y >= 0 && y <= 100) {
    point = { x, y };
    render();
  }
};
$("listen").hidden = !("speechSynthesis" in window);
$("listen").onclick = () => {
  if (speechSynthesis.speaking) return stop();
  const u = new SpeechSynthesisUtterance(
    [notes.title, notes.summary, $("detail").innerText].join(". "),
  );
  u.lang = (notes.lang || lang) === "vi" ? "vi-VN" : "en-US";
  $("listen").classList.add("selected");
  u.onend = u.onerror = () => $("listen").classList.remove("selected");
  speechSynthesis.speak(u);
};
function jpeg(src, focus) {
  const w = src.videoWidth || src.naturalWidth,
    h = src.videoHeight || src.naturalHeight;
  if (!w || !h) throw Error("image");
  const sw = focus ? w * 0.36 : w,
    sh = focus ? h * 0.36 : h;
  const x = focus
    ? Math.max(0, Math.min(w - sw, (w * focus.x) / 100 - sw / 2))
    : 0;
  const y = focus
    ? Math.max(0, Math.min(h - sh, (h * focus.y) / 100 - sh / 2))
    : 0;
  const scale = Math.min(1, 1080 / Math.max(sw, sh)),
    canvas = el("canvas");
  canvas.width = Math.max(1, Math.round(sw * scale));
  canvas.height = Math.max(1, Math.round(sh * scale));
  canvas
    .getContext("2d")
    .drawImage(src, x, y, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}
$("send").onclick = async () => {
  const key = $("connect").apiKey;
  if (!key) {
    $("status").textContent = customElements.get("polli-connect")
      ? t(
          "Choose Connect at the top, then return here.",
          "Chọn Connect ở đầu trang, sau đó quay lại đây.",
        )
      : t(
          "Connect failed to load. Check your network and reload.",
          "Không tải được Connect. Kiểm tra mạng và tải lại.",
        );
    window.scrollTo(0, 0);
    return;
  }
  const op = (request = new AbortController());
  $("send").disabled = true;
  $("status").textContent = t("Reading the photo…", "Đang phân tích ảnh…");
  const timeout = setTimeout(() => op.abort(), 65000);
  try {
    const image = $("photo");
    await image.decode();
    const answer = await explain({
      image: jpeg(image),
      focus: point ? jpeg(image, point) : null,
      question: $("question").value.trim(),
      lang,
      key,
      signal: op.signal,
    });
    if (request !== op) return;
    if (answer.error) {
      $("status").textContent = answer.error;
      return;
    }
    load(photo, { ...answer, ai: true, lang });
    $("notes").scrollIntoView({ block: "nearest" });
  } catch (e) {
    if (request !== op) return;
    $("status").textContent =
      {
        401: t(
          "Session expired. Disconnect, then reconnect.",
          "Phiên đã hết hạn. Ngắt và kết nối lại.",
        ),
        402: t(
          "Check your credit balance or app budget.",
          "Kiểm tra tín dụng hoặc hạn mức.",
        ),
        429: t(
          "Busy right now. Try again in a minute.",
          "Hệ thống bận. Thử lại sau một phút.",
        ),
      }[e.message] ||
      t(
        "Could not read the photo. Try again with a clear image.",
        "Không phân tích được. Hãy thử lại với ảnh rõ hơn.",
      );
  } finally {
    clearTimeout(timeout);
    if (request === op) {
      request = null;
      $("send").disabled = false;
    }
  }
};
function modal(name) {
  $("heading").textContent = name;
  $("body").replaceChildren();
  $("modal").className = "";
  if (!$("modal").open) $("modal").showModal();
  return $("body");
}
function closeModal() {
  $("modal").close();
}
function stopCamera() {
  stream?.getTracks().forEach((track) => track.stop());
  stream = null;
}
$("close").onclick = closeModal;
$("modal").onclose = stopCamera;
window.addEventListener("pagehide", stopCamera);
$("full").onclick = () => {
  let img = el("img");
  img.src = photo;
  img.alt = $("photo").alt;
  modal(img.alt).append(img);
  $("modal").className = "zoom";
};
$("upload").onclick = () => $("file").click();
$("file").onchange = async () => {
  const file = $("file").files[0];
  if (!file) return;
  $("file").value = "";
  const img = new Image();
  img.src = URL.createObjectURL(file);
  try {
    await img.decode();
    load(jpeg(img), null);
  } catch {
    modal(t("Cannot read this photo", "Không mở được ảnh")).append(
      el(
        "p",
        t("Try a JPEG, WebP or PNG photo.", "Hãy thử ảnh JPEG, WebP hoặc PNG."),
      ),
    );
  } finally {
    URL.revokeObjectURL(img.src);
  }
};
$("camera").onclick = async () => {
  const box = modal(t("Camera", "Máy ảnh")),
    v = el("video"),
    bar = el("div");
  bar.className = "actions";
  v.muted = true;
  v.autoplay = true;
  v.playsInline = true;
  const shoot = button(t("Take photo", "Chụp ảnh"), () => {
    const pic = jpeg(v);
    closeModal();
    load(pic, null);
  });
  shoot.className = "primary";
  shoot.disabled = true;
  v.onplaying = () => (shoot.disabled = false);
  let rear = true;
  const flip = button(t("Flip", "Đổi camera"), () => {
    rear = !rear;
    start();
  });
  bar.append(shoot, flip);
  box.append(v, bar);
  async function start() {
    stopCamera();
    shoot.disabled = flip.disabled = true;
    try {
      const live = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: rear ? "environment" : "user" },
          width: { ideal: 1600 },
        },
        audio: false,
      });
      if (!v.isConnected || !$("modal").open) {
        live.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = live;
      v.srcObject = live;
      flip.disabled = false;
    } catch {
      if (!v.isConnected) return;
      box.replaceChildren(
        el(
          "p",
          t(
            "Camera unavailable. Allow camera access in browser settings or choose a photo.",
            "Không mở được camera. Cho phép truy cập trong trình duyệt hoặc chọn ảnh.",
          ),
        ),
        button(t("Upload photo", "Tải ảnh lên"), () => {
          closeModal();
          $("file").click();
        }),
      );
    }
  }
  start();
};
function store(action) {
  return new Promise((resolve, reject) => {
    const db = indexedDB.open("clueframe", 1);
    db.onupgradeneeded = () =>
      db.result.createObjectStore("entries", { keyPath: "id" });
    db.onerror = reject;
    db.onsuccess = () => {
      const tx = db.result.transaction("entries", "readwrite"),
        result = action(tx.objectStore("entries"));
      tx.oncomplete = () => {
        db.result.close();
        resolve(result.result);
      };
      tx.onabort = () => {
        db.result.close();
        reject();
      };
    };
  });
}
function storageError() {
  modal(t("Storage unavailable", "Không thể lưu")).append(
    el(
      "p",
      t(
        "Allow site storage or free some space.",
        "Cho phép trang lưu dữ liệu hoặc giải phóng dung lượng.",
      ),
    ),
  );
}
$("save").onclick = async () => {
  if (savedId) return $("journal").click();
  const id = Date.now(),
    entry = { id, photo, notes };
  try {
    await store((s) => s.put(entry));
    if (entry.notes === notes) {
      savedId = id;
      render();
      $("journal").click();
    }
  } catch {
    storageError();
  }
};
$("journal").onclick = async () => {
  const box = modal(t("Fieldbook", "Sổ tay"));
  try {
    const entries = await store((s) => s.getAll());
    box.append(
      el(
        "p",
        entries.length
          ? t("Saved in this browser only.", "Chỉ lưu trong trình duyệt này.")
          : t(
              "Use the bookmark beside Field notes to save a photo and its clues here.",
              "Nhấn dấu trang bên cạnh Ghi chú để lưu ảnh và lời giải thích.",
            ),
      ),
    );
    for (const item of entries.reverse()) {
      const row = el("div");
      row.className = "entry";
      const img = el("img");
      img.src = item.photo;
      img.alt = "";
      const open = button(item.notes.title, () => {
        load(item.photo, item.notes, item.id);
        closeModal();
      });
      open.prepend(img);
      const remove = button(t("Delete", "Xóa"), async () => {
        if (
          !confirm(
            t(
              "Delete this saved photo and its notes?",
              "Xóa ảnh và ghi chú này?",
            ),
          )
        )
          return;
        try {
          await store((s) => s.delete(item.id));
          if (item.id === savedId) {
            savedId = null;
            render();
          }
          $("journal").click();
        } catch {
          storageError();
        }
      });
      row.append(open, remove);
      box.append(row);
    }
  } catch {
    storageError();
  }
};
$("about").onclick = () => {
  const box = modal(t("Privacy & credits", "Riêng tư & nguồn"));
  const src = el("a", "Carey James Balboa · Wikimedia Commons ↗");
  src.href =
    "https://commons.wikimedia.org/wiki/File:Red_eyed_tree_frog_edit2.jpg";
  src.target = "_blank";
  src.rel = "noopener";
  box.append(
    el(
      "p",
      t(
        "Camera preview and focus selection stay on your device. Explain photo sends a resized JPEG, any focus crop and your question to Pollinations for GPT-5.4 Nano. Each analysis uses your own credits. Avoid sensitive photos.",
        "Camera và bước chọn chi tiết chạy trên thiết bị. Khi yêu cầu giải thích, ảnh JPEG thu nhỏ, phần đã chọn và câu hỏi được gửi tới Pollinations dùng GPT-5.4 Nano và tín dụng của bạn. Tránh ảnh nhạy cảm.",
      ),
    ),
    el(
      "p",
      t(
        "Only bookmarked photos are stored in your fieldbook. Delete them there. The Connect widget holds access in this tab. Disconnect from its menu. Read aloud uses your browser’s speech service.",
        "Sổ tay chỉ lưu ảnh bạn đánh dấu và cho phép xóa ảnh. Connect lưu quyền truy cập trong thẻ này. Mở menu Connect để ngắt kết nối. Tính năng đọc dùng dịch vụ giọng nói của trình duyệt.",
      ),
    ),
    el(
      "p",
      t(
        "AI explanations and marker positions can be wrong. Check important details. The sample has prewritten notes and uses no credits until you ask a question.",
        "AI có thể giải thích hoặc đặt điểm sai. Hãy kiểm tra thông tin quan trọng. Ảnh mẫu có ghi chú sẵn và chỉ tính phí khi bạn gửi yêu cầu giải thích.",
      ),
    ),
    el(
      "p",
      t("Sample photo, public domain", "Ảnh mẫu thuộc phạm vi công cộng"),
    ),
    src,
  );
};
translate();
render();
