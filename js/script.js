// 1. Tema. Sayfa normalde koyu açılır.
const temaDugmesi = document.querySelector("#tema");

try {
  if (localStorage.getItem("tema") === "aydinlik") {
    document.body.classList.add("aydinlik");
  }
} catch {
  // Tarayıcı kayıtlı tercihi okumaya izin vermezse koyu tema kalır.
}

temaDugmesi.addEventListener("click", function () {
  // toggle sınıfı ekler veya kaldırır. Sınıf eklendiyse true döner.
  const aydinlik = document.body.classList.toggle("aydinlik");
  const tema = aydinlik ? "aydinlik" : "karanlik";

  try {
    localStorage.setItem("tema", tema);
  } catch {
    // Tarayıcı kayda izin vermese de tema bu sayfada değişir.
  }
});

// 2. Mobil menü
const menu = document.querySelector("#menu");
const hamburger = document.querySelector("#hamburger");

function menuKapat() {
  menu.classList.remove("acik");
  hamburger.setAttribute("aria-expanded", "false");
  hamburger.focus();
}

hamburger.addEventListener("click", function () {
  if (menu.classList.contains("acik")) {
    menuKapat();
  } else {
    menu.classList.add("acik");
    hamburger.setAttribute("aria-expanded", "true");
    menu.querySelector("a").focus();
  }
});

document.addEventListener("keydown", function (olay) {
  if (olay.key === "Escape" && menu.classList.contains("acik")) {
    menuKapat();
  }
});

// 3. Bu bölüm yalnızca rezervasyon formunun olduğu sayfada çalışır.
const form = document.querySelector("#rezervasyon");
if (form) {
  const ad = document.querySelector("#ad");
  const telefon = document.querySelector("#telefon");
  const hizmet = document.querySelector("#hizmet");
  const sure = document.querySelector("#sure");
  const sureKutusu = document.querySelector("#sureKutusu");
  const tarih = document.querySelector("#tarih");
  const tarihKutusu = document.querySelector("#tarihKutusu");
  const saat = document.querySelector("#saat");
  const saatKutusu = document.querySelector("#saatKutusu");
  const toplam = document.querySelector("#toplam");
  const bilgi = document.querySelector("#bilgi");
  const onay = document.querySelector("#onay");

  // Gizli alanları devre dışı bırakıyoruz ki form bu bilgileri istemesin.
  function hizmetDegisti() {
    const secim = hizmet.value;
    const kayitHizmetleri = ["vokal", "paket1", "paket2"];

    saatKutusu.hidden = !kayitHizmetleri.includes(secim);
    saat.disabled = saatKutusu.hidden;
    tarihKutusu.classList.toggle("tam", saatKutusu.hidden);
    if (saat.disabled) {
      saat.value = "";
    }

    sureKutusu.hidden = secim !== "vokal";
    sure.disabled = sureKutusu.hidden;

    saatleriGuncelle();
    fiyatHesapla();
  }

  // 4. Ücret hesabı
  function sureGecerli() {
    const saatSayisi = Number(sure.value);
    return saatSayisi >= 1 && Number.isSafeInteger(saatSayisi);
  }

  function tl(tutar) {
    return tutar.toLocaleString("tr-TR") + " TL";
  }

  function fiyatHesapla() {
    const secim = hizmet.value;
    let ucret = 0;
    toplam.textContent = "—";

    if (secim === "vokal" && !sureGecerli()) {
      bilgi.textContent = "En az 1 saat olacak şekilde tam sayı gir.";
      return;
    }

    if (secim === "vokal") {
      const saatSayisi = Number(sure.value);
      const saatUcreti = 1500;
      ucret = saatSayisi * saatUcreti;
      bilgi.textContent = saatSayisi + " saat × " + tl(saatUcreti);
    } else if (secim === "mix") {
      ucret = 7000;
      bilgi.textContent = "Bir parça için sabit ücret.";
    } else if (secim === "beat") {
      ucret = 3000;
      bilgi.textContent = "Bir beat için sabit ücret.";
    } else if (secim === "paket1") {
      ucret = 3500;
    } else if (secim === "paket2") {
      ucret = 10000;
    } else {
      bilgi.textContent = "Ücreti görmek için hizmet seç.";
      return;
    }

    // İki paket için de aynı kayıt koşulları geçerli.
    if (secim === "paket1" || secim === "paket2") {
      bilgi.textContent = hizmet.selectedOptions[0].textContent +
        ". Bir şarkı için geçerli. Şarkı tamamlanana kadar kayıt. Saat sınırı ve ek saat ücreti yok.";
    }
    toplam.textContent = tl(ucret);
  }

  // 5. Tarih ve saat seçimi
  function bugun() {
    const simdi = new Date();
    const ay = String(simdi.getMonth() + 1).padStart(2, "0");
    const gun = String(simdi.getDate()).padStart(2, "0");
    return simdi.getFullYear() + "-" + ay + "-" + gun;
  }

  function saatGecti(saatDegeri) {
    if (!tarih.value || !saatDegeri) return false;

    // Örneğin 2026-12-31 ve 15:00 birleşince 2026-12-31T15:00 olur.
    const baslangic = new Date(tarih.value + "T" + saatDegeri);
    return baslangic < new Date();
  }

  function saatleriGuncelle() {
    tarih.min = bugun();
    saat.setCustomValidity("");

    // İlk seçenek "Saat seçin" olduğu için 1'den başlıyoruz.
    for (let i = 1; i < saat.options.length; i++) {
      const secenek = saat.options[i];
      secenek.disabled = saatGecti(secenek.value);
    }

    if (saat.selectedOptions[0].disabled) {
      saat.value = "";
    }
    if (saatGecti("23:00")) {
      saat.options[0].textContent = "Daha ileri bir tarih seçin";
    } else {
      saat.options[0].textContent = "Saat seçin";
    }
  }

  // 6. Formdaki bilgileri kontrol etme
  function adSoyadGecerli(deger) {
    // Fazla boşlukları teke indir. Ad ve soyad arasında boşluk olmalı.
    const adSoyad = deger.trim().replace(/\s+/g, " ");
    if (!adSoyad.includes(" ")) return false;

    // Jean-Luc O’Neill gibi isimlerde her parçayı ayrı kontrol et.
    const parcalar = adSoyad.split(/[ '’-]/);
    for (const parca of parcalar) {
      // Her parça bir harfle başlar. Harfler ve aksan işaretleri kabul edilir.
      if (!/^\p{L}[\p{L}\p{M}]*$/u.test(parca)) return false;
    }
    return true;
  }

  // Boşluk, parantez, kısa çizgi ve varsa ülke kodunu kaldır.
  function telefonGecerli(deger) {
    let numara = deger.replace(/[ ()-]/g, "");
    if (numara.startsWith("+90")) {
      numara = numara.slice(3);
    } else if (numara.startsWith("0")) {
      numara = numara.slice(1);
    }
    return /^[2-5][0-9]{9}$/.test(numara);
  }

  function bilgileriKontrolEt() {
    tarih.min = bugun();
    if (!adSoyadGecerli(ad.value)) {
      ad.setCustomValidity("Adını ve soyadını aralarında boşluk bırakarak, rakam kullanmadan yaz.");
    }
    if (!telefonGecerli(telefon.value)) {
      telefon.setCustomValidity("Geçerli bir Türkiye telefon numarası gir. Örnek 0532 123 45 67");
    }
    if (!sure.disabled && !sureGecerli()) {
      sure.setCustomValidity("Geçerli bir tam saat gir.");
    }
    if (!saat.disabled && saatGecti(saat.value)) {
      saat.setCustomValidity("İleri bir tarih ve saat seç.");
    }
    return form.reportValidity();
  }

  // Seçilen hizmette yalnızca kullanılan alanları özete ekle.
  function ozetGoster() {
    let zaman = tarih.value.split("-").reverse().join(".");
    if (!saat.disabled) zaman += " · " + saat.value;
    if (!sure.disabled) zaman += " · " + sure.value + " saat";

    document.querySelector("#ozHizmet").textContent = hizmet.selectedOptions[0].textContent;
    document.querySelector("#ozTarih").textContent = zaman;
    document.querySelector("#ozToplam").textContent = toplam.textContent;
    onay.hidden = false;
    onay.scrollIntoView({ block: "nearest" });
  }

  // 7. Form açıldığında saat listesini hazırla ve bağlantıdaki hizmeti seç.
  for (let i = 0; i < 24; i++) {
    const tamSaat = String(i).padStart(2, "0") + ":00";
    saat.add(new Option(tamSaat, tamSaat));
  }

  // Örnek bağlantı: rezervasyon.html?hizmet=paket1
  const kodlar = ["vokal", "mix", "beat", "paket1", "paket2"];
  const kod = new URLSearchParams(window.location.search).get("hizmet");
  if (kodlar.includes(kod)) {
    hizmet.value = kod;
  }
  hizmetDegisti();

  // 8. Kullanıcı formu değiştirdiğinde veya gönderdiğinde yapılacaklar
  hizmet.addEventListener("change", hizmetDegisti);
  tarih.addEventListener("input", saatleriGuncelle);
  sure.addEventListener("input", fiyatHesapla);

  // Bilgiler değişince eski onayı ve düzeltilen alanın hatasını temizle.
  form.addEventListener("input", function (olay) {
    onay.hidden = true;
    olay.target.setCustomValidity("");
  });

  form.addEventListener("submit", function (olay) {
    olay.preventDefault();
    if (bilgileriKontrolEt()) {
      ozetGoster();
    }
  });
}

// Yılbaşı ışıkları ve kar sadece giriş fotoğrafının üstünde.
const isiklar = document.querySelector(".isiklar");
const kar = document.querySelector(".kar");
if (isiklar) {
  for (let i = 0; i <= 32; i++) {
    const lamba = document.createElement("i");
    lamba.style.left = i * 100 / 32 + "%";
    lamba.style.top = 38 * Math.abs(Math.sin(i * Math.PI / 16)) - 5 + "%";
    isiklar.appendChild(lamba);
  }
  for (let i = 0; i < 72; i++) {
    const tane = document.createElement("i");
    const boyut = 1 + Math.random() * 3;
    tane.style.width = boyut + "px";
    tane.style.height = boyut + "px";
    tane.style.left = Math.random() * 105 + "%";
    tane.style.opacity = 0.2 + Math.random() * 0.5;
    tane.style.animationDuration = 26 - boyut * 4 + "s";
    tane.style.animationDelay = -Math.random() * 25 + "s";
    kar.appendChild(tane);
  }
}
