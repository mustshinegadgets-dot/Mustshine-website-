const whatsappNumber = '2348066025051'

export function whatsappLink(message: string) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

export const generalWhatsappLink = whatsappLink('Hello Musthine Gadgets, I need help with my gadget.')
