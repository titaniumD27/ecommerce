// import { defineWidgetConfig } from "@medusajs/admin-sdk"
// import { useEffect } from "react"

// const KhojLoginWidget = () => {
//   useEffect(() => {
//     const applyKhojBranding = () => {
//       // 1. Change "Welcome to Medusa" to "Welcome to KHOJ"
//       document.querySelectorAll("h1, h2, h3, p, span").forEach((el) => {
//         if (el.textContent?.trim() === "Welcome to Medusa") {
//           el.textContent = "Welcome to KHOJ"
//         }
//       })

//       // 2. Replace the Medusa logo icon with a clean "KHOJ" badge
//       const logoSvg = document.querySelector("svg")
//       const logoBox = logoSvg?.closest("div")
//       if (logoBox && !logoBox.dataset.khojCustomized) {
//         logoBox.dataset.khojCustomized = "true"
//         logoBox.innerHTML = `<span style="font-weight: 700; font-size: 16px; letter-spacing: 0.12em; color: #ffffff;">KHOJ</span>`
//       }
//     }

//     // Run immediately and watch for React re-renders on the login screen
//     applyKhojBranding()
//     const observer = new MutationObserver(applyKhojBranding)
//     observer.observe(document.body, { childList: true, subtree: true })

//     return () => observer.disconnect()
//   }, [])

//   return null
// }

// export const config = defineWidgetConfig({
//   zone: "login.before",
// })

// export default KhojLoginWidget


import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { useEffect } from "react"
import khojLogo from "../assets/logo.png"

const KhojLoginWidget = () => {
  useEffect(() => {
    const applyKhojBranding = () => {
      // 1. Change "Welcome to Medusa" to "Welcome to KHOJ"
      document.querySelectorAll("h1, h2, h3, p, span").forEach((el) => {
        if (el.textContent?.trim() === "Welcome to Medusa") {
          el.textContent = "Welcome to KHOJ"
        }
      })

      // 2. Target only the brand logo SVG (skip SVGs inside buttons or password fields)
      const svgs = Array.from(document.querySelectorAll("svg"))
      const logoSvg = svgs.find((svg) => {
        if (svg.closest("button")) return false
        const formContainer = svg.closest("form") || document.body
        const hasPasswordInput = Boolean(formContainer.querySelector('input[type="password"]'))
        const isInsideInputWrapper = Boolean(svg.parentElement?.querySelector("input"))
        return hasPasswordInput && !isInsideInputWrapper
      })

      const logoBox = logoSvg?.closest("div")
      if (logoBox && !logoBox.dataset.khojCustomized) {
        logoBox.dataset.khojCustomized = "true"
        logoBox.innerHTML = `
          <img
            src="${khojLogo}"
            alt="KHOJ"
            style="height: 36px; width: auto; object-fit: contain; display: block;"
          />
        `
      }
    }

    applyKhojBranding()
    const observer = new MutationObserver(applyKhojBranding)
    observer.observe(document.body, { childList: true, subtree: true })

    return () => observer.disconnect()
  }, [])

  return null
}

export const config = defineWidgetConfig({
  zone: "login.before",
})

export default KhojLoginWidget