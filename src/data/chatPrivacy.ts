export function maskContact(text: string) {
  return text
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[link externo ocultado]')
    .replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, '[e-mail ocultado]')
    .replace(/(^|\s)@[\w.]+/g, '$1[perfil externo ocultado]')
    .replace(/(?<!\w)(?:\+?55[ .-]?)?(?:\(?\d{2}\)?[ .-]?)?\d{4,5}[ .-]?\d{4}(?!\w)/g, '[telefone ocultado]');
}
