const state = {
  questions: [],
  nextOptionLetterCode: 69,
  pendingImageUrl: "",
};

const qType = document.getElementById("questionType");
const mcOptions = document.getElementById("mcOptions");
const addOptionBtn = document.getElementById("addOptionBtn");
const answerToggle = document.getElementById("answerToggle");
const answerWrap = document.getElementById("answerWrap");
const imageToggle = document.getElementById("imageToggle");
const imageControls = document.getElementById("imageControls");
const previewImage = document.getElementById("previewImage");
const questionList = document.getElementById("questionList");
const generatorTemplates = {
  pilihan_ganda: ({ subject, level, grade, topic, index }) => ({
    text: `(${subject} ${level} kelas ${grade}) ${topic}: Pernyataan berikut yang paling tepat adalah ... [Soal ${index}]`,
    options: [
      { key: "A", value: `${topic} selalu tidak berpengaruh pada kehidupan sehari-hari.` },
      { key: "B", value: `${topic} dapat dijelaskan dengan konsep dasar ${subject}.` },
      { key: "C", value: `${topic} hanya berlaku untuk eksperimen di laboratorium.` },
      { key: "D", value: `${topic} tidak dapat diamati menggunakan data.` },
    ],
    answerKey: "B",
  }),
  isian: ({ subject, level, grade, topic, index }) => ({
    text: `(${subject} ${level} kelas ${grade}) Lengkapi kalimat berikut tentang ${topic}: Konsep paling penting pada topik ini adalah ________. [Soal ${index}]`,
    options: [],
    answerKey: `Konsep inti ${topic}`,
  }),
  essay: ({ subject, level, grade, topic, index }) => ({
    text: `(${subject} ${level} kelas ${grade}) Jelaskan hubungan ${topic} dengan penerapannya dalam kehidupan nyata. Sertakan minimal dua contoh. [Soal ${index}]`,
    options: [],
    answerKey: `Jawaban memuat definisi ${topic}, analisis, dan 2 contoh penerapan.`,
  }),
};

qType.addEventListener("change", () => {
  mcOptions.classList.toggle("hidden", qType.value !== "pilihan_ganda");
});

answerToggle.addEventListener("change", () => {
  answerWrap.classList.toggle("hidden", !answerToggle.checked);
});

imageToggle.addEventListener("change", () => {
  imageControls.classList.toggle("hidden", !imageToggle.checked);
});

addOptionBtn.addEventListener("click", () => {
  const label = String.fromCharCode(state.nextOptionLetterCode++);
  const wrapper = document.createElement("label");
  wrapper.innerHTML = `Opsi ${label} <input data-opt="${label}" type="text" />`;
  mcOptions.insertBefore(wrapper, addOptionBtn);
});

document.getElementById("generateImageBtn").addEventListener("click", async () => {
  const prompt = document.getElementById("imagePrompt").value.trim();
  if (!prompt) {
    alert("Masukkan prompt gambar dulu.");
    return;
  }

  const aiUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?nologo=true`;
  state.pendingImageUrl = aiUrl;
  previewImage.src = aiUrl;
  previewImage.classList.remove("hidden");
});

document.getElementById("addQuestionBtn").addEventListener("click", () => {
  const type = qType.value;
  const text = document.getElementById("questionText").value.trim();
  if (!text) {
    alert("Pertanyaan tidak boleh kosong.");
    return;
  }

  const options =
    type === "pilihan_ganda"
      ? Array.from(mcOptions.querySelectorAll("input[data-opt]"))
          .map((input) => ({ key: input.dataset.opt, value: input.value.trim() }))
          .filter((x) => x.value)
      : [];

  const question = {
    type,
    text,
    options,
    hots: document.getElementById("hotsToggle").checked,
    answerKey: answerToggle.checked ? document.getElementById("answerKey").value.trim() : "",
    imageUrl: imageToggle.checked ? state.pendingImageUrl : "",
  };

  state.questions.push(question);
  renderQuestions();
  resetForm();
});

document.getElementById("generateQuestionsBtn").addEventListener("click", () => {
  const type = document.getElementById("genQuestionType").value;
  const subject = document.getElementById("genSubject").value.trim();
  const level = document.getElementById("genLevel").value.trim();
  const grade = document.getElementById("genGrade").value.trim();
  const topic = document.getElementById("genTopic").value.trim();
  const count = Number(document.getElementById("genCount").value);

  if (!subject || !level || !grade || !topic || !count) {
    alert("Lengkapi jenis soal, mata pelajaran, jenjang, kelas, topik, dan jumlah soal.");
    return;
  }

  const templateBuilder = generatorTemplates[type];
  for (let i = 1; i <= Math.min(count, 20); i++) {
    const item = templateBuilder({ subject, level, grade, topic, index: i });
    state.questions.push({
      type,
      text: item.text,
      options: item.options,
      hots: i % 2 === 0,
      answerKey: item.answerKey,
      imageUrl: "",
    });
  }

  renderQuestions();
});

function resetForm() {
  document.getElementById("questionText").value = "";
  document.getElementById("hotsToggle").checked = false;
  document.getElementById("answerToggle").checked = false;
  document.getElementById("answerKey").value = "";
  answerWrap.classList.add("hidden");
  document.getElementById("imageToggle").checked = false;
  document.getElementById("imagePrompt").value = "";
  imageControls.classList.add("hidden");
  previewImage.classList.add("hidden");
  previewImage.src = "";
  state.pendingImageUrl = "";

  Array.from(mcOptions.querySelectorAll("input[data-opt]")).forEach((input) => {
    input.value = "";
  });
}

function renderQuestions() {
  if (!state.questions.length) {
    questionList.innerHTML = '<p class="muted">Belum ada soal.</p>';
    return;
  }

  questionList.innerHTML = state.questions
    .map((q, idx) => {
      const optionHtml =
        q.type === "pilihan_ganda"
          ? `<ul>${q.options.map((o) => `<li>${o.key}. ${o.value}</li>`).join("")}</ul>`
          : "";
      const keyHtml = q.answerKey ? `<p><b>Kunci:</b> ${q.answerKey}</p>` : "";
      const imageHtml = q.imageUrl ? `<img src="${q.imageUrl}" alt="Gambar AI soal ${idx + 1}" />` : "";
      const hots = q.hots ? '<span class="badge">HOTS</span>' : "";
      return `<article class="question-item">
        <h3>${idx + 1}. [${q.type.replace("_", " ")}] ${hots}</h3>
        <p>${q.text}</p>
        ${optionHtml}
        ${imageHtml}
        ${keyHtml}
      </article>`;
    })
    .join("");
}

document.getElementById("printBtn").addEventListener("click", () => {
  window.print();
});

document.getElementById("pdfBtn").addEventListener("click", () => {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF();

  let y = 14;
  const title = document.getElementById("docTitle").value || "Paket Soal";
  const meta = document.getElementById("docMeta").value || "";
  pdf.setFontSize(14);
  pdf.text(title, 10, y);
  y += 8;
  pdf.setFontSize(11);
  if (meta) {
    pdf.text(meta, 10, y);
    y += 8;
  }

  state.questions.forEach((q, i) => {
    const lines = pdf.splitTextToSize(`${i + 1}. ${q.text}${q.hots ? " [HOTS]" : ""}`, 180);
    if (y + lines.length * 7 > 280) {
      pdf.addPage();
      y = 12;
    }
    pdf.text(lines, 10, y);
    y += lines.length * 6;

    if (q.type === "pilihan_ganda") {
      q.options.forEach((opt) => {
        pdf.text(`   ${opt.key}. ${opt.value}`, 12, y);
        y += 6;
      });
    }

    if (q.answerKey) {
      pdf.text(`Kunci: ${q.answerKey}`, 12, y);
      y += 6;
    }

    if (q.imageUrl) {
      pdf.text(`Gambar AI: ${q.imageUrl}`, 12, y);
      y += 6;
    }

    y += 4;
  });

  pdf.save(`${title.replace(/\s+/g, "_")}.pdf`);
});

document.getElementById("docxBtn").addEventListener("click", async () => {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel } = window.docx;
  const title = document.getElementById("docTitle").value || "Paket Soal";
  const meta = document.getElementById("docMeta").value || "";

  const children = [
    new Paragraph({ text: title, heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: meta }),
    new Paragraph({ text: "" }),
  ];

  state.questions.forEach((q, i) => {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: `${i + 1}. ${q.text}${q.hots ? " [HOTS]" : ""}`, bold: true }),
        ],
      })
    );

    if (q.type === "pilihan_ganda") {
      q.options.forEach((opt) => {
        children.push(new Paragraph({ text: `${opt.key}. ${opt.value}` }));
      });
    }

    if (q.imageUrl) {
      children.push(new Paragraph({ text: `Gambar AI: ${q.imageUrl}` }));
    }

    if (q.answerKey) {
      children.push(new Paragraph({ text: `Kunci Jawaban: ${q.answerKey}` }));
    }

    children.push(new Paragraph({ text: "" }));
  });

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${title.replace(/\s+/g, "_")}.docx`);
});
