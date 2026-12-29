// Draws the app icons and iPhone launch screens. Run from the project folder: swift scripts/icons.swift
import AppKit
func rgb(_ h: Int) -> CGColor { CGColor(srgbRed: CGFloat(h >> 16 & 255) / 255, green: CGFloat(h >> 8 & 255) / 255, blue: CGFloat(h & 255) / 255, alpha: 1) }
func png(_ path: String, _ w: Int, _ h: Int, _ draw: (CGContext) -> Void) {
  let c = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  draw(c)
  try! NSBitmapImageRep(cgImage: c.makeImage()!).representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: path))
}
/// An H whose crossbar is a loaded barbell. `s` is the mark's width.
func mark(_ c: CGContext, _ x: CGFloat, _ y: CGFloat, _ s: CGFloat, plates: Int, bar: Int) {
  let r = { (a: CGFloat, b: CGFloat, w: CGFloat, h: CGFloat, k: CGFloat, col: Int) in
    c.setFillColor(rgb(col)); c.addPath(CGPath(roundedRect: CGRect(x: x + a * s, y: y + b * s, width: w * s, height: h * s), cornerWidth: k * s, cornerHeight: k * s, transform: nil)); c.fillPath() }
  r(0, 0.445, 1, 0.11, 0.055, bar)
  r(0.12, 0, 0.2, 1, 0.07, plates); r(0.68, 0, 0.2, 1, 0.07, plates)
}
for (p, n) in [("apple-touch-icon", 180), ("icon-192", 192), ("icon-512", 512)] {
  png("icons/\(p).png", n, n) { c in let k = CGFloat(n); c.setFillColor(rgb(0x17171d)); c.fill(CGRect(x: 0, y: 0, width: k, height: k)); mark(c, k * 0.23, k * 0.23, k * 0.54, plates: 0xf4f4f7, bar: 0xf06844) }
}
// Width, height (points) and scale of every iPhone screen from the SE up.
let phones: [(Int, Int, Int)] = [(375, 667, 2), (414, 896, 2), (375, 812, 3), (414, 896, 3), (390, 844, 3), (393, 852, 3), (402, 874, 3), (420, 912, 3), (428, 926, 3), (430, 932, 3), (440, 956, 3)]
var tags = ""
for (w, h, k) in phones {
  for (mode, bg, plate) in [("light", 0xedecea, 0x1b1c1f), ("dark", 0x000000, 0xf4f4f7)] {
    let W = w * k, H = h * k, s = CGFloat(76 * k), file = "icons/splash/\(W)x\(H)-\(mode).png"
    png(file, W, H) { c in c.setFillColor(rgb(bg)); c.fill(CGRect(x: 0, y: 0, width: W, height: H)); mark(c, (CGFloat(W) - s) / 2, (CGFloat(H) - s) / 2, s, plates: plate, bar: 0xd9512c) }
    tags += "<link rel=\"apple-touch-startup-image\" media=\"(device-width:\(w)px) and (device-height:\(h)px) and (-webkit-device-pixel-ratio:\(k)) and (prefers-color-scheme:\(mode))\" href=\"./\(file)\">\n"
  }
}
// The page's list of launch screens is written here too, so the two always match.
var page = try! String(contentsOfFile: "index.html", encoding: .utf8)
let a = page.range(of: "<!--splash-->")!, end = page.range(of: "<!--/splash-->")
page.replaceSubrange(a.lowerBound..<(end?.upperBound ?? a.upperBound), with: "<!--splash-->\n" + tags + "<!--/splash-->")
try! page.write(toFile: "index.html", atomically: true, encoding: .utf8)
