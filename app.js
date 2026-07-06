(() => {
  const STORAGE_KEY = "meishi-cards";

  const el = {
    search: document.getElementById("input-search"),
    btnNew: document.getElementById("btn-new"),
    cardList: document.getElementById("card-list"),

    paneEmpty: document.getElementById("pane-empty"),
    paneDetail: document.getElementById("pane-detail"),
    paneForm: document.getElementById("pane-form"),

    detailName: document.getElementById("detail-name"),
    detailCompany: document.getElementById("detail-company"),
    detailTitle: document.getElementById("detail-title"),
    detailEmail: document.getElementById("detail-email"),
    detailPhone: document.getElementById("detail-phone"),
    detailMemo: document.getElementById("detail-memo"),
    btnEdit: document.getElementById("btn-edit"),
    btnDelete: document.getElementById("btn-delete"),

    formHeading: document.getElementById("form-heading"),
    form: document.getElementById("form-card"),
    inputName: document.getElementById("input-name"),
    inputCompany: document.getElementById("input-company"),
    inputTitle: document.getElementById("input-title"),
    inputEmail: document.getElementById("input-email"),
    inputPhone: document.getElementById("input-phone"),
    inputMemo: document.getElementById("input-memo"),
    btnCancel: document.getElementById("btn-cancel"),
  };

  let cards = [];
  let selectedId = null;
  let editingId = null; // null = 新規登録、id = 編集中の名刺

  function seedInitialCards() {
    const now = Date.now();
    return [
      {
        id: String(now - 3000),
        name: "山田 太郎",
        company: "株式会社サンプル商事",
        title: "営業部 部長",
        email: "yamada@sample-shoji.example.com",
        phone: "03-1234-5678",
        memo: "展示会「Tech Expo 2026」で名刺交換。新規取引の相談あり。",
        createdAt: new Date(now - 3000).toISOString(),
      },
      {
        id: String(now - 2000),
        name: "佐藤 花子",
        company: "テストデザイン合同会社",
        title: "アートディレクター",
        email: "sato@test-design.example.com",
        phone: "090-2345-6789",
        memo: "紹介経由でロゴデザインの相談に来訪。",
        createdAt: new Date(now - 2000).toISOString(),
      },
      {
        id: String(now - 1000),
        name: "鈴木 一郎",
        company: "架空テクノロジー株式会社",
        title: "エンジニア",
        email: "suzuki@kakuu-tech.example.com",
        phone: "080-3456-7890",
        memo: "勉強会の懇親会で名刺交換。",
        createdAt: new Date(now - 1000).toISOString(),
      },
    ];
  }

  function loadCards() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      cards = seedInitialCards();
      saveCards();
      return;
    }
    cards = JSON.parse(raw);
  }

  function saveCards() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  }

  function showPane(name) {
    el.paneEmpty.classList.add("hidden");
    el.paneDetail.classList.add("hidden");
    el.paneForm.classList.add("hidden");
    const target = { empty: el.paneEmpty, detail: el.paneDetail, form: el.paneForm }[name];
    target.classList.remove("hidden");
  }

  function sortedCards() {
    return [...cards].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  function matchesSearch(card, query) {
    if (!query) return true;
    const q = query.toLowerCase();
    return [card.name, card.company, card.title].some((v) => (v ?? "").toLowerCase().includes(q));
  }

  function cardClassName(isSelected) {
    const base = "px-4 py-3 border-b border-gray-100 cursor-pointer border-l-4";
    return isSelected
      ? `${base} border-l-[#c15f3c] bg-orange-50`
      : `${base} border-l-transparent hover:bg-gray-50`;
  }

  function buildCardElement(card) {
    const div = document.createElement("div");
    div.id = `card-${card.id}`;
    div.dataset.cardId = card.id;
    div.className = cardClassName(card.id === selectedId);

    const name = document.createElement("p");
    name.className = "text-sm font-medium text-gray-900";
    name.textContent = card.name;
    div.appendChild(name);

    const company = document.createElement("p");
    company.className = "text-xs text-gray-600";
    company.textContent = card.company;
    div.appendChild(company);

    if (card.title) {
      const title = document.createElement("p");
      title.className = "text-xs text-gray-400";
      title.textContent = card.title;
      div.appendChild(title);
    }
    return div;
  }

  function renderCardList() {
    const query = el.search.value.trim();
    const list = sortedCards().filter((card) => matchesSearch(card, query));
    el.cardList.innerHTML = "";
    list.forEach((card) => el.cardList.appendChild(buildCardElement(card)));
  }

  function renderDetail(id) {
    const card = cards.find((c) => c.id === id);
    if (!card) return;
    el.detailName.textContent = card.name;
    el.detailCompany.textContent = card.company;
    el.detailTitle.textContent = card.title || "";
    el.detailEmail.textContent = card.email || "—";
    el.detailPhone.textContent = card.phone || "—";
    el.detailMemo.textContent = card.memo || "—";
  }

  function selectCard(id) {
    selectedId = id;
    renderCardList();
    renderDetail(id);
    showPane("detail");
  }

  function resetForm() {
    el.formHeading.textContent = "新規登録";
    el.inputName.value = "";
    el.inputCompany.value = "";
    el.inputTitle.value = "";
    el.inputEmail.value = "";
    el.inputPhone.value = "";
    el.inputMemo.value = "";
  }

  function fillForm(card) {
    el.formHeading.textContent = "名刺を編集";
    el.inputName.value = card.name;
    el.inputCompany.value = card.company;
    el.inputTitle.value = card.title || "";
    el.inputEmail.value = card.email || "";
    el.inputPhone.value = card.phone || "";
    el.inputMemo.value = card.memo || "";
  }

  function openNewForm() {
    editingId = null;
    resetForm();
    showPane("form");
  }

  function openEditForm(id) {
    const card = cards.find((c) => c.id === id);
    if (!card) return;
    editingId = id;
    fillForm(card);
    showPane("form");
  }

  function buildCardData() {
    return {
      name: el.inputName.value.trim(),
      company: el.inputCompany.value.trim(),
      title: el.inputTitle.value.trim(),
      email: el.inputEmail.value.trim(),
      phone: el.inputPhone.value.trim(),
      memo: el.inputMemo.value.trim(),
    };
  }

  function createCard(data) {
    const newCard = { id: String(Date.now()), ...data, createdAt: new Date().toISOString() };
    cards.push(newCard);
    saveCards();
    selectCard(newCard.id);
  }

  function updateCard(id, data) {
    const card = cards.find((c) => c.id === id);
    if (!card) return;
    Object.assign(card, data);
    saveCards();
    selectCard(id);
  }

  function deleteCard(id) {
    // ひとり用・単一タブ想定のため排他制御は行わず、確認ダイアログのみで安全性を担保する
    if (!confirm("この名刺を削除しますか？")) return;
    cards = cards.filter((c) => c.id !== id);
    saveCards();
    selectedId = null;
    renderCardList();
    showPane("empty");
  }

  function handleSave(e) {
    e.preventDefault();
    const data = buildCardData();
    if (!data.name || !data.company) {
      alert("氏名と会社名は必須です");
      return;
    }
    if (editingId) {
      updateCard(editingId, data);
    } else {
      createCard(data);
    }
  }

  function handleCancel() {
    if (selectedId) {
      showPane("detail");
      return;
    }
    showPane("empty");
  }

  function handleCardListClick(e) {
    const target = e.target.closest("[data-card-id]");
    if (!target) return;
    selectCard(target.dataset.cardId);
  }

  function bindEvents() {
    el.btnNew.addEventListener("click", openNewForm);
    el.cardList.addEventListener("click", handleCardListClick);
    el.search.addEventListener("input", renderCardList);
    el.btnEdit.addEventListener("click", () => openEditForm(selectedId));
    el.btnDelete.addEventListener("click", () => deleteCard(selectedId));
    el.form.addEventListener("submit", handleSave);
    el.btnCancel.addEventListener("click", handleCancel);
  }

  function init() {
    loadCards();
    bindEvents();
    renderCardList();
    showPane("empty");
  }

  init();
})();
