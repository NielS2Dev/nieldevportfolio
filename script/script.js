// Vou fazer primeiro a preparação do "ambiente"

const $ = s => document.querySelector(s); /* Aqui será meu atalho para achar um elemento por exemplo $#id ou $class */
const cenas = [...document.querySelectorAll('.cena')]; /* Lista (array) de todas as seções (.cena) */

// aqui irá funcionar ou é pra funcionar kk como "pediu menos movimento no sistema true/false"
const calmo = matchMedia('(prefers-reduce-motion: reduces)').matches;


// ==== Aqui está as minhas configurações dos FUNDO e BARRA LATERAL====

const fundos = cenas.map(c => { 
    const f = document.createElement('div'); /* criar uma div para o fundo */
    
    f.style.backgroundImage = `url("${c.dataset.fundo}")`; /* Imagem do data-fundo que está lá no meu HTML */

    $('#fundos').append(f); /* coloca a div na pagina de dentro de fundos */
    
    $('#lateral').insertAdjacentHTML('beforeend', /* Cria o tracinho/link no final da barra lateral */
        `<a href="#${c.id}"><span>${c.dataset.nome}</span></a>`
        /* Aqui usa o id-data nome da seção */
    );
    
    return f
});

const itens = [...$('#lateral').children]; /* Aqui é meu array dos tracinhos criados */


// Fazer o sisteminha do mouse e rolagem

let mx = 0, my = 0; /* Onde o mous e está agora é de -1 a 1 */
let sx = 0, sy = 0; /* mouse suavizado persegue o mx e my devagar */
let rolagem = scrollY, anterior = scrollY ;  /* Rolagem suavizada e posição anterior do scroll */
addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth * 2 - 1;
    my = e.clientY / innerHeight * 2 - 1;
});


addEventListener('scrholl', () => { /* rodar toda vez que a página rolar */
    // escondendo se está descendo (scrollY > anterior) e ja passou de 150px
    $('header').classList.toggle('escondido', scrollY > anterior && scrollY > 150);
    anterior = scrollY;  /* lembrar a posição para comprar na proxima rolagem */
})


const tela = $('#particulas'), ctx = tela.getContext('2d');
const pontos = Array.from({length: 80}, () => ({
    x: Math.random(),
    y: Math.random(),
    z: .2+ Math.random() * .8
}));


// essa parte do código vou pegar uma ja feita que achei no github que foi feito com ajuda de ia e depois eu altero

function ajustar(){ tela.width = innerWidth; tela.height = innerHeight; } // deixa o canvas do tamanho da janela
addEventListener('resize', ajustar);       // ajusta se a janela mudar de tamanho
ajustar();                                 // roda uma vez ao abrir a página

// ===== E. ANIMAÇÃO E PARALLAX =====
function animar(){                         // função principal (loop infinito de animação)
    rolagem += (scrollY - rolagem) * .08;  // anda 8% da distância até a posição real do scroll
    sx += (mx - sx) * .05;                 // suaviza o mouse no eixo X (5% por quadro)
    sy += (my - sy) * .05;                 // suaviza o mouse no eixo Y (5% por quadro)

    cenas.forEach((c, i) => {              // para cada seção (c) e seu índice (i)
        // d = distância da seção até o centro da tela (0 = centro, negativo = abaixo, positivo = acima)
        const d = (c.offsetTop + c.offsetHeight / 2 - rolagem - innerHeight / 2) / innerHeight;
        const perto = Math.max(0, 1 - Math.abs(d));    // 1 = no centro, 0 = longe (nunca menor que 0)
        fundos[i].style.opacity = perto;               // mostra o fundo conforme a proximidade
        if (calmo) return;                             // se pediu menos movimento, pula o parallax
        // move o fundo oposto ao mouse e conforme o scroll; scale(1.05) evita bordas vazias
        fundos[i].style.transform = `translate3d(${sx * -12}px, ${d * 8}%, 0) scale(1.05)`;
        const palco = c.querySelector('.palco'), card = c.querySelector('.card'); // busca elementos da cena
        // inclina em 3D (rotate), sobe/desce (translateY) e aumenta o tamanho conforme chega no centro
        if (palco) palco.style.transform = `perspective(900px) translateY(${d * 110}px) rotateY(${sx * 9}deg) rotateX(${sy * -9}deg) scale(${.82 + perto * .18})`;
        card.style.translate = `0 ${d * 35}px`;        // desloca o card suavemente na vertical
    });

    // tracinho da seção atual
    const meio = scrollY + innerHeight / 2;            // ponto exato do meio da tela no scroll atual
    const atual = cenas.filter(c => c.offsetTop <= meio).length - 1; // índice da última seção que passou do meio
    itens.forEach((a, i) => a.classList.toggle('ativo', i === atual)); // ativa só o tracinho atual

    // barra de progresso (scaleX vai de 0 no topo até 1 no fim da página)
    $('#progresso').style.transform = `scaleX(${scrollY / (document.body.scrollHeight - innerHeight)})`;

    // desenha as bolinhas
    ctx.clearRect(0, 0, tela.width, tela.height);      // apaga o quadro anterior
    ctx.fillStyle = '#ffd9a8';                         // cor das bolinhas
    pontos.forEach(p => {                              // para cada bolinha (p)
        if (!calmo) p.y = (p.y - .0006 * p.z + 1) % 1; // sobe devagar (perto sobe mais rápido); % 1 faz voltar pra baixo
        ctx.globalAlpha = p.z * .6;                    // transparência (mais longe = mais transparente)
        ctx.beginPath();                               // inicia um novo desenho
        ctx.arc(p.x * tela.width + sx * 25 * p.z,      // posição X com parallax do mouse
            ((p.y * tela.height - rolagem * p.z * .2) % tela.height + tela.height) % tela.height, // Y com loop infinito na tela
            p.z * 2, 0, 7);                            // círculo: raio, ângulo inicial (0), ângulo final (~2π)
        ctx.fill();                                    // pinta a bolinha
    });

    requestAnimationFrame(animar);         // repete no próximo quadro (geralmente 60fps)
}
animar();                                  // começa o loop