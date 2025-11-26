(function () {
    'use strict';

    // Bloquear APENAS atalhos de cópia (não DevTools)
    document.addEventListener('keydown', (e) => {
        const target = e.target;

        // Permitir tudo em inputs e textareas
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true') {
            return true;
        }

        // Bloquear apenas Ctrl+C, Ctrl+X, Ctrl+A fora de inputs
        const blocked =
            (e.ctrlKey && (e.keyCode === 67 || e.keyCode === 88 || e.keyCode === 65)) ||
            (e.metaKey && e.keyCode === 67);

        if (blocked) {
            e.preventDefault();
            e.stopPropagation();
            return false;
        }
    }, true);

    // Bloquear clique direito APENAS em imagens e textos
    document.addEventListener('contextmenu', (e) => {
        const target = e.target;
        // Permitir em inputs, textareas, botões
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'BUTTON' || target.closest('button')) {
            return true;
        }
        e.preventDefault();
        return false;
    }, true);

    // Bloquear seleção APENAS fora de inputs
    document.addEventListener('selectstart', (e) => {
        const target = e.target;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true') {
            return true;
        }
        e.preventDefault();
        return false;
    }, true);

    // Bloquear copiar/colar APENAS fora de inputs
    ['copy', 'cut'].forEach(event => {
        document.addEventListener(event, (e) => {
            const target = e.target;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true') {
                return true;
            }
            e.preventDefault();
            return false;
        }, true);
    });

    // Bloquear arrastar APENAS imagens
    document.addEventListener('dragstart', (e) => {
        const target = e.target;
        if (target.tagName === 'IMG' || target.tagName === 'SVG') {
            e.preventDefault();
            return false;
        }
    }, true);

    // Meta tags de proteção
    const meta1 = document.createElement('meta');
    meta1.name = 'robots';
    meta1.content = 'noindex, nofollow';
    document.head.appendChild(meta1);

})();
