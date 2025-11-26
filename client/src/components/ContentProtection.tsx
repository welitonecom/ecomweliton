import { useEffect } from 'react';

export function ContentProtection() {
  useEffect(() => {
    // Bloquear clique direito APENAS em imagens e textos (não em botões/inputs)
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Permitir clique direito em inputs, textareas, botões
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'BUTTON' || target.closest('button')) {
        return true;
      }
      e.preventDefault();
      return false;
    };

    // Bloquear APENAS atalhos de cópia (não bloquear DevTools)
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;

      // Permitir TUDO em inputs e textareas
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true') {
        return true;
      }

      // Bloquear APENAS copiar/colar/selecionar tudo fora de inputs
      if (
        (e.ctrlKey && (e.key === 'c' || e.key === 'C')) ||
        (e.ctrlKey && (e.key === 'x' || e.key === 'X')) ||
        (e.ctrlKey && (e.key === 'a' || e.key === 'A')) ||
        (e.metaKey && (e.key === 'c' || e.key === 'C'))
      ) {
        e.preventDefault();
        return false;
      }
    };

    // Bloquear arrastar APENAS imagens
    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG' || target.tagName === 'SVG') {
        e.preventDefault();
        return false;
      }
    };

    // Bloquear seleção APENAS de textos normais (não inputs)
    const handleSelectStart = (e: Event) => {
      const target = e.target as HTMLElement;
      // Permitir seleção em inputs, textareas e elementos editáveis
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true') {
        return true;
      }
      e.preventDefault();
      return false;
    };

    // Bloquear copiar (mas permitir em inputs)
    const handleCopy = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true') {
        return true;
      }
      e.preventDefault();
      e.clipboardData?.setData('text/plain', '');
      return false;
    };

    // Bloquear recortar (mas permitir em inputs)
    const handleCut = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true') {
        return true;
      }
      e.preventDefault();
      return false;
    };

    // Adicionar listeners
    document.addEventListener('contextmenu', handleContextMenu, true);
    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('dragstart', handleDragStart, true);
    document.addEventListener('selectstart', handleSelectStart, true);
    document.addEventListener('copy', handleCopy, true);
    document.addEventListener('cut', handleCut, true);

    // Cleanup
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu, true);
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('dragstart', handleDragStart, true);
      document.removeEventListener('selectstart', handleSelectStart, true);
      document.removeEventListener('copy', handleCopy, true);
      document.removeEventListener('cut', handleCut, true);
    };
  }, []);

  return null;
}
