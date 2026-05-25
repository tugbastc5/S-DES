
const T_ = {
    P10: [3, 5, 2, 7, 4, 10, 1, 9, 8, 6],
    P8:  [6, 3, 7, 4, 8, 5, 10, 9],
    IP:  [2, 6, 3, 1, 4, 8, 5, 7],
    IP_INV: [4, 1, 3, 5, 7, 2, 8, 6],
    EP:  [4, 1, 2, 3, 2, 3, 4, 1],
    P4:  [2, 4, 3, 1],
    S0:  [[1, 0, 3, 2], [3, 2, 1, 0], [0, 2, 1, 3], [3, 1, 3, 2]],
    S1:  [[0, 1, 2, 3], [2, 0, 1, 3], [3, 0, 1, 0], [2, 1, 0, 3]]
};

let stepsList = [];
let currentStepIndex = -1;

const permute = (bits, table) => table.map(pos => bits[pos - 1]);
const shift = (bits, n) => [...bits.slice(n), ...bits.slice(0, n)];
const xor = (a, b) => a.map((x, i) => x ^ b[i]);

// --- ARAYÜZ FONKSİYONLARI ---
//Analiz ve saldırı modu arasında geçiş
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById('tab-' + tabName).classList.add('active');
   if(event) event.currentTarget.classList.add('active');
    document.getElementById('bottom-nav').style.display = (tabName === 'analyzer') ? 'flex' : 'none';
}
//3. biti girmek için açılacak alan
function toggleIV() {
    const mode = document.getElementById("mode").value;
    document.getElementById("iv").style.display = (mode === "ECB") ? "none" : "block";
}
//onluk,ikilik ve ascii seçimine göre değişecek örnek
function updatePlaceholder() {
    const type = document.getElementById("input-type").value;
    const placeholders = { "bin": "Örn: 10101010", "dec": "Örn: 56", "ascii": "Örn: hi" };
    document.getElementById("text").placeholder = placeholders[type] || "";
}
//bitleri ekranda kutucuklar şeklinde gösterir
function renderBits(bits) {
    return `<div class="bit-row">` + bits.map(b => `<div class="bit-box ${b==1?'one':''}">${b}</div>`).join('') + `</div>`;
}


function renderTable(table, color) {
    return `<div class="table-mini" style="border-color:${color}">` + 
           table.map(pos => `<div class="cell" style="color:${color}">${pos}</div>`).join('') + 
           `</div>`;
}
//sbox tablosu
function renderSBox(bits, table, name) {
    const r = parseInt(""+bits[0]+bits[3], 2);
    const c = parseInt(""+bits[1]+bits[2], 2);
    const res = table[r][c].toString(2).padStart(2, '0');
    let html = `<div class="sbox-card"><b>${name} S-Box</b><table>`;
    table.forEach((row, i) => {
        html += "<tr>";
        row.forEach((v, j) => {
            html += `<td class="${(i === r && j === c) ? 'selected' : ''}">${v}</td>`;
        });
        html += "</tr>";
    });
    html += `</table><p>Çıktı: <b>${res}</b></p></div>`;
    return { val: res.split("").map(Number), html };
}
//her işlem adımınnı gösterir
function createStepCard(title, desc, input, table, tableColor, output, extraHtml = "") {
    return `
        <div class="step-card">
            <div class="step-header"><h3>${title}</h3><p>${desc}</p></div>
            <div class="step-body">
                <div class="io-section"><b>Giriş:</b> ${renderBits(input)}</div>
                ${table ? `<div class="table-section"><b>Tablo / Parametre:</b> ${renderTable(table, tableColor)}</div>` : ""}
                ${extraHtml}
                <div class="io-section"><b>Çıktı:</b> ${renderBits(output)}</div>
            </div>
        </div>`;
}
//sdes işlemleri
function fk(bits, key, round) {
    let L = bits.slice(0, 4);
    let R = bits.slice(4, 8);

    let ep = permute(R, T_.EP);
    stepsList.push(createStepCard(`Round ${round}: Expand (EP)`, "Sağ blok 4 bitten 8 bite genişletildi.", R, T_.EP, "var(--amber)", ep));

    let xored = xor(ep, key);
    stepsList.push(createStepCard(`Round ${round}: Key XOR`, "Genişletilmiş blok anahtar ile XORlandı.", ep, null, null, xored));

    let s0 = renderSBox(xored.slice(0, 4), T_.S0, "S0");
    let s1 = renderSBox(xored.slice(4, 8), T_.S1, "S1");
    stepsList.push(`<div class="step-card"><h3>Round ${round}: S-Box Sonuçları</h3><div class="sbox-row">${s0.html}${s1.html}</div></div>`);

    let p4 = permute([...s0.val, ...s1.val], T_.P4);
    stepsList.push(createStepCard(`Round ${round}: P4 Permütasyonu`, "S-Box çıktıları birleştirilip P4 uygulandı.", [...s0.val, ...s1.val], T_.P4, "var(--cyan)", p4));

    // 5. L0 ile XOR (Toplama)
    let leftResult = xor(L, p4);
    stepsList.push(createStepCard(`Round ${round}: L0 XOR P4`, "Sol blok, P4 sonucu ile toplandı.", L, null, null, leftResult));

    // Sonuç: Yeni Sol + Eski Sağ
    return [...leftResult, ...R];

}
//8 bitlik bloğu şifreleme adımları uygulama
function sdesEncryptBlock(block, k1, k2) {
    let ip = permute(block, T_.IP);
    stepsList.push(createStepCard("IP (İlksel Permütasyon)", "Veri bloğu başlangıç tablosuna göre karıştırıldı.", block, T_.IP, "var(--cyan)", ip));
    
    let r1 = fk(ip, k1, 1);

    let sw = [...r1.slice(4, 8), ...r1.slice(0, 4)];
    stepsList.push(createStepCard("SW (Swap)", "Sol ve sağ blok yer değiştirdi.", r1, null, null, sw));
    
    let r2 = fk(sw, k2, 2);

    let final = permute(r2, T_.IP_INV);
    stepsList.push(createStepCard("IP⁻¹ (Final Permütasyon)", "Şifreleme tamamlandı.", r2, T_.IP_INV, "var(--green)", final));
    
    return final;
}
function startProcess(type) {
    // Burada type 'encrypt' veya 'decrypt' olarak gelir
    encrypt(type);
}
//analizi başlata basıldığında çalışan alan
function encrypt(opType) {
    const keyVal = document.getElementById("key").value;
    const textVal = document.getElementById("text").value;
    const inputType = document.getElementById("input-type").value;
    const mode = document.getElementById("mode").value;
    const ivVal = document.getElementById("iv").value;

    let key = [];
    if (/^[01]{10}$/.test(keyVal)) {
        // Zaten ikilik girilmiş
        key = keyVal.split("").map(Number);
    } else if (!isNaN(keyVal) && keyVal !== "") {
        // Onluk girilmiş (Örn: 512 -> 1000000000)
        let num = parseInt(keyVal);
        if (num < 0 || num > 1023) return alert("Onluk anahtar 0-1023 arasında olmalı!");
        key = num.toString(2).padStart(10, '0').split("").map(Number);
    } else {
   return alert("Anahtar 10-bit ikilik veya 0-1023 arası onluk sayı olmalı!");
    }
    // --- 2. TEXT (PLAINTEXT) DÖNÜŞTÜRME (8-bit) ---
    let data = [];
    if (inputType === "bin") {
        if (!/^[01]{8}$/.test(textVal)) return alert("8-bit ikilik veri girin!");
        data = textVal.split("").map(Number);
    } 
    else if (inputType === "dec") {
        let num = parseInt(textVal);
        if (isNaN(num) || num < 0 || num > 255) return alert("Onluk değer 0-255 arasında olmalı!");
        data = num.toString(2).padStart(8, '0').split("").map(Number);
    } 
    else if (inputType === "ascii") {
        if (textVal.length === 0) return alert("Metin girin!");
        // İlk karakterin ASCII kodunu alıp 8 bite çevirir
        let charCode = textVal.charCodeAt(0);
        if (charCode > 255) return alert("Sadece standart ASCII karakterleri desteklenir!");
        data = charCode.toString(2).padStart(8, '0').split("").map(Number);
    }

    stepsList = [];

    // KEY GEN
    let p10 = permute(key, T_.P10);
    stepsList.push(createStepCard("P10 Permütasyonu", "Anahtar P10 tablosuna göre yer değiştirdi.", key, T_.P10, "var(--purple)", p10));
    
    let L = p10.slice(0,5), R = p10.slice(5,10);
    L = shift(L, 1); R = shift(R, 1);
    const k1 = permute([...L, ...R], T_.P8);
    stepsList.push(createStepCard("K1 Üretimi", "Sola 1 kaydırma ve P8 uygulandı.", [...L, ...R], T_.P8, "var(--purple)", k1));

    L = shift(L, 2); R = shift(R, 2);
    const k2 = permute([...L, ...R], T_.P8);
    stepsList.push(createStepCard("K2 Üretimi", "Sola 2 kaydırma ve P8 uygulandı.", [...L, ...R], T_.P8, "var(--purple)", k2));

    // MODLARA GÖRE ŞİFRELEME
    let currentIv = ivVal.padStart(8,'0').split("").map(Number);
    let output;
    
    // Anahtar sırasını belirle
    // Şifrelerken: k1 -> k2 | Çözerken: k2 -> k1
    const firstKey = (opType === "encrypt") ? k1 : k2;
    const secondKey = (opType === "encrypt") ? k2 : k1;

    if(opType === "encrypt") {
        document.querySelector("#display-area h2").innerHTML = `SONUÇ (CIPHERTEXT): <span id="result">-</span>`;
    if (mode === "CBC") {
        let xored = xor(data, currentIv);
        stepsList.push(createStepCard("CBC: XOR Adımı", "Veri, IV ile XORlandı.", data, null, null, xored));
        output = sdesEncryptBlock(xored, k1, k2);
    } else {
        output = sdesEncryptBlock(data, k1, k2);
    } 
    }else{
        document.querySelector("#display-area h2").innerHTML = `SONUÇ (PLAINTEXT): <span id="result">-</span>`;
        // ŞİFRE ÇÖZME MODLARI
        if (mode === "CBC") {
            // CBC Decrypt: Ciphertext önce çözülür, sonra IV/Önceki Ciphertext ile XORlanır
            let decrypted = sdesEncryptBlock(data, firstKey, secondKey);
            output = xor(decrypted, currentIv);
            stepsList.push(createStepCard("CBC Çözme Sonrası XOR", "Decrypted ⊕ IV/Önceki Cipher", decrypted, null, null, output));
        } 
        else {
            output = sdesEncryptBlock(data, firstKey, secondKey);
        }
    }
    
    

    document.getElementById("result").innerText = output.join("");
    // Eğer onluk veya ASCII ise ek bilgi göster
    const outDec = parseInt(output.join(""), 2);
    const outAscii = String.fromCharCode(outDec);
    console.log(`Sonuç - Dec: ${outDec}, ASCII: ${outAscii}`);

    currentStepIndex = 0;
    showStep(0);
    updateNav();
}

function sifrele(metin, anahtar) {
    let anahtarlar = altAnahtarUret(anahtar);
    let bitler = permute(metin, IP); // IP
    bitler = fK_Fonksiyonu(bitler, anahtarlar.k1); // fK1
    bitler = bitler.slice(4, 8).concat(bitler.slice(0, 4)); // SW
    bitler = fK_Fonksiyonu(bitler, anahtarlar.k2); // fK2
    return permute(bitler, IP_INV); // IP-1
}


    // --- INPUT DOĞRULAMA ---
function validateBinary(input, length){
    if(!input){
        return "Boş alan bırakılamaz!";
    }
    if(input.length !== length){
        return `${length} bit olmalı!`;
    }
    if(!/^[01]+$/.test(input)){
        return "Sadece 0 ve 1 girilmeli!";
    }
    return null;
} 


    function bruteForce() {
    const p = document.getElementById("bf-plain").value; 
    const c = document.getElementById("bf-cipher").value;
    const resText = document.getElementById("bf-result-text"); 
    const resultArea = document.getElementById("bf-result-area");

    // Input kontrolü
    if (!/^[01]{8}$/.test(p) || !/^[01]{8}$/.test(c)) {
        alert("Plaintext ve Ciphertext 8-bit ikilik olmalıdır!");
        return;
    }

    resultArea.style.display = "block";

    let start = performance.now();
    let keys = [];

    // 10-bit tüm anahtarları dene
    for (let i = 0; i < 1024; i++) {
        let keyStr = i.toString(2).padStart(10, '0');
        let keyArr = keyStr.split('').map(Number);

        let result = quickEncrypt(p, keyArr);

        if (result === c) {
            keys.push(keyStr);
        }
    }

    let end = performance.now();

    resText.innerHTML = `
        <div style="color: var(--cyan); margin-bottom:10px;">
            <b>Bulunan anahtar sayısı:</b> ${keys.length}<br>
            <b>Süre:</b> ${(end - start).toFixed(2)} ms
        </div>
        <ul style="list-style:none; padding:0; text-align:left;">
    ${keys.map(k => `<li style="border-bottom:1px solid #333; padding:4px;">🔑 ${k}</li>`).join('')}
        </ul>
    `;
}

    function quickEncrypt(p, key) {
    const pBits = p.split("").map(Number);

    // KEY GENERATION
    const p10 = permute(key, T_.P10);
    let Lk = p10.slice(0,5), Rk = p10.slice(5,10);

    Lk = shift(Lk, 1); 
    Rk = shift(Rk, 1);
    const k1 = permute([...Lk, ...Rk], T_.P8);

    Lk = shift(Lk, 2); 
    Rk = shift(Rk, 2);
    const k2 = permute([...Lk, ...Rk], T_.P8);

    // fK fonksiyonu
    const f = (b, k) => {
        let ep = permute(b.slice(4,8), T_.EP);
        let x = xor(ep, k);

        const s = (bits, t) => 
            t[parseInt(""+bits[0]+bits[3],2)]
             [parseInt(""+bits[1]+bits[2],2)]
             .toString(2).padStart(2,'0')
             .split("").map(Number);

        let p4 = permute(
            [...s(x.slice(0,4), T_.S0), ...s(x.slice(4,8), T_.S1)],
            T_.P4
        );

        return [...xor(b.slice(0,4), p4), ...b.slice(4,8)];
    };

    // Şifreleme
    let bits = permute(pBits, T_.IP);

    bits = f(bits, k1);
    bits = [...bits.slice(4,8), ...bits.slice(0,4)];
    bits = f(bits, k2);

    return permute(bits, T_.IP_INV).join("");
}

function showStep(i) { document.getElementById("step-display").innerHTML = stepsList[i]; }
function nextStep() { if(currentStepIndex < stepsList.length-1) { currentStepIndex++; showStep(currentStepIndex); updateNav(); } } 
function prevStep() { if(currentStepIndex > 0) { currentStepIndex--; showStep(currentStepIndex); updateNav(); } } 
function updateNav() {
    document.getElementById("step-counter").innerText = `${currentStepIndex+1} / ${stepsList.length}`;
    document.getElementById("progress-bar").style.width = `${((currentStepIndex+1)/stepsList.length)*100}%`;
}

