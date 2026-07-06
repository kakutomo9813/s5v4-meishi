import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);

const TABLE = "business_cards";

(() => {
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

  function toCard(row) {
    return { ...row, createdAt: row.created_at };
  }

  async function loadCards() {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      alert(`名刺一覧の取得に失敗しました: ${error.message}`);
      return;
    }
    cards = data.map(toCard);
  }

  function showPane(name) {
    el.paneEmpty.classList.add("hidden");
    el.paneDetail.classList.add("hidden");
    el.paneForm.classList.add("hidden");
    const target = { empty: el.paneEmpty, detail: el.paneDetail, form: el.paneForm }[name];
    target.classList.remove("hidden");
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
    const list = cards.filter((card) => matchesSearch(card, query));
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

  async function createCard(data) {
    const { data: row, error } = await supabase.from(TABLE).insert(data).select().single();
    if (error) {
      alert(`名刺の登録に失敗しました: ${error.message}`);
      return;
    }
    await loadCards();
    selectCard(row.id);
  }

  async function updateCard(id, data) {
    const { error } = await supabase.from(TABLE).update(data).eq("id", id);
    if (error) {
      alert(`名刺の更新に失敗しました: ${error.message}`);
      return;
    }
    await loadCards();
    selectCard(id);
  }

  async function deleteCard(id) {
    if (!confirm("この名刺を削除しますか？")) return;
    const { error } = await supabase.from(TABLE).delete().eq("id", id);
    if (error) {
      alert(`名刺の削除に失敗しました: ${error.message}`);
      return;
    }
    await loadCards();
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

  async function init() {
    await loadCards();
    bindEvents();
    renderCardList();
    showPane("empty");
  }

  init();
})();
