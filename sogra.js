const fleeBtn = document.getElementById('fleeBtn');
const buttonArea = document.querySelector('.button-area');
const modal = document.getElementById('messageModal');
const closeModal = document.getElementById('closeModal');
const galleryTrack = document.getElementById('galleryTrack');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const bgMusic = document.getElementById('bgMusic');

let attempts = 0;
const maxAttemptsBeforeAllow = 6; // depois disso, o botão para de fugir
let allowClick = false;

function randomPositionWithinArea(btn){
    const areaRect = buttonArea.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    // margens para não sair
    const pad = 6;
    const maxLeft = areaRect.width - btnRect.width - pad;
    const maxTop  = areaRect.height - btnRect.height - pad;
    const left = pad + Math.random()*maxLeft;
    const top  = pad + Math.random()*maxTop;
    btn.style.left = left + 'px';
    btn.style.top  = top + 'px';
    btn.style.transform = 'translate(0,0)';
}

function flee(){
    if (allowClick) return;
    attempts++;
    randomPositionWithinArea(fleeBtn);
    if (attempts >= maxAttemptsBeforeAllow){
        allowClick = true;
        document.getElementById('hint').textContent = 'Agora sim, pode clicar!';
    }
}

// Faz o botão fugir quando o mouse se aproxima
buttonArea.addEventListener('mousemove', (e)=>{
    if (allowClick) return;
    const threshold = 90; // distância para fugir
    const rect = fleeBtn.getBoundingClientRect();
    const dx = Math.abs(e.clientX - (rect.left + rect.width/2));
    const dy = Math.abs(e.clientY - (rect.top + rect.height/2));
    if (Math.hypot(dx, dy) < threshold){
        flee();
    }
});

// Toque em mobile: primeiro toque move, depois libera
buttonArea.addEventListener('touchstart', ()=>{
    if (!allowClick) flee();
},{passive:true});

// Ao carregar, centraliza em CSS (já) e prepara área
window.addEventListener('resize', ()=>{
    // nada especial — posição é relativa à área
});

// Clique mostra a mensagem
fleeBtn.addEventListener('click', ()=>{
    if (!allowClick) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
});
closeModal.addEventListener('click', ()=>{
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
});
modal.addEventListener('click', (e)=>{
    if (e.target === modal){
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden','true');
    }
});

// Galeria simples
let index = 0;
function updateGallery(){
    const step = 256; // px aproximado considerando gap + largura
    galleryTrack.scrollTo({left:index*step, behavior:'smooth'});
}
prevBtn.addEventListener('click', ()=>{ index = Math.max(0, index-1); updateGallery(); });
nextBtn.addEventListener('click', ()=>{ index = Math.min(galleryTrack.children.length-1, index+1); updateGallery(); });

// Música: tocar após primeira interação
function enableMusicOnce(){
    const handler = ()=>{
        if (bgMusic) {
            bgMusic.volume = 0.6;
            bgMusic.play().catch(()=>{});
        }
        document.removeEventListener('click', handler);
        document.removeEventListener('touchstart', handler);
    };
    document.addEventListener('click', handler, { once:true });
    document.addEventListener('touchstart', handler, { once:true, passive:true });
}

enableMusicOnce();

// Também tenta tocar quando a mensagem abrir
fleeBtn.addEventListener('click', ()=>{
    if (allowClick && bgMusic && bgMusic.paused) {
        bgMusic.play().catch(()=>{});
    }
});


