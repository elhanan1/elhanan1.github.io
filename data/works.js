/**
 * The whole of the site's content: the name and tagline, the About copy,
 * every project, and the degree year by year.
 *
 * This file is written by the studio page (admin.html) — open it, edit,
 * press Publish, and it is committed back here. It can still be edited
 * by hand: it is ordinary JavaScript, and the studio reads whatever is
 * in it. See docs/CONTENT.md for what every field means and how the
 * images are named.
 *
 * The small wrapper below is what lets the studio's preview show the
 * real pages with unpublished edits in them: with ?preview=1 in the URL
 * the pages read the draft the studio left in sessionStorage instead of
 * the published data. Nothing else about the site depends on it.
 */
window.SITE_DATA = (function () {
  var published = {
    "person": {
      "name": "elhanan itzkovich",
      "tagline": "Industrial design student"
    },
    "about": {
      "bio": "I'm an industrial design student interested in how everyday objects earn their shape — the small decisions in proportion, material and mechanism that make something feel inevitable once it exists. This site collects project work from the last few years of study, from early sketches through to finished prototypes.",
      "email": "elhananitzkovich@gmail.com",
      "instagram": "https://instagram.com/elhanan_itzkovich",
      "behance": "https://behance.net/yourhandle",
      "linkedin": "https://linkedin.com/in/yourhandle",
      "cv": "assets/cv-placeholder.pdf"
    },
    "works": [
      {
        "id": "looker-chair",
        "title": "Looker-Chair",
        "year": 2024,
        "category": "Transit furniture",
        "size": "small",
        "blurb": "An airport seat that locks your carry-on in place the moment you sit down.",
        "intro": "",
        "process": "",
        "materials": [
          "carton"
        ],
        "sketch": {
          "viewBox": "0 0 400 400",
          "path": "M113.5,247.2 L108.1,254.1 Q102.7,261 100.6,269.5 L99.2,275.2 Q95.6,289.4 82.9,296.8 L82.6,297.1 Q69.6,304.7 72.1,289.9 L73.3,283 Q76.1,266.9 83,252 L87.2,242.9 Q89.8,237.2 84.2,234.3 L81.5,232.9 Q78.6,231.4 77.5,228.4 L77.5,228.4 Q76.4,225.3 77.2,222.2 L77.9,219.5 Q79.4,213.6 83.2,208.9 L83.9,207.9 Q88.4,202.2 94,197.6 L97.3,194.9 Q106.3,187.6 117,183.3 L117.6,183 Q129,178.5 131.7,166.6 L132.5,162.9 Q136.1,147.3 136.1,131.4 L136.1,126.3 Q136.2,105.3 157.2,105.1 L205.8,104.6 Q214.1,104.6 221.8,107.9 L221.8,107.9 Q229.4,111.2 229.6,119.5 L230.5,156.6 Q230.7,167 220.7,169.8 L215.6,171.1 Q210.7,172.5 207.3,168.6 L207.3,168.6 Q204,164.6 198.9,164.6 L184.6,164.6 Q177.1,164.5 170,162.3 L170,162.3 Q163,160 158.9,153.7 L152.4,143.9 Q149.6,139.4 150.3,134.2 L150.3,134.2 Q151.1,129 155.3,126 L155.7,125.7 Q160.4,122.3 166.1,122 L191.7,120.7 Q197.4,120.4 202.7,122.8 L202.7,122.8 Q207.9,125.1 209.6,130.6 L211.1,135.8 Q214.3,146.6 208.4,156.1 L208.2,156.3 Q202.1,166 202,177.5 L201.9,183.9 Q201.8,189.5 197.4,193 L196.9,193.4 Q193.1,196.5 188.2,196.8 L188.2,196.8 Q183.3,197.1 178.5,196.1 L140.4,188.5 Q131.9,186.7 124.7,191.7 L120.2,194.8 Q117.5,196.6 117.6,199.9 L117.6,199.9 Q117.7,203.2 120,205.4 L126.1,211.3 Q133.3,218.3 142.8,221.4 L144.2,221.9 Q152.2,224.5 160.4,222.2 L160.4,222.2 Q168.6,220 172.5,212.5 L172.8,212.1 Q176.9,204.2 176.7,213.1 L176.7,213.8 Q176.4,223.5 178.7,214.1 L180.1,208 Q181.1,204 184.4,201.4 L184.4,201.4 Q187.6,198.8 191.8,198.7 L196.6,198.5 Q201.6,198.3 205.4,201.5 L205.4,201.5 Q209.3,204.7 214.1,206 L218.4,207.2 Q227.5,209.6 235.3,204.5 L251.5,193.9 Q258.9,189.1 264.3,182 L265.3,180.6 Q269.6,174.9 269.1,167.9 L269.1,167.5 Q268.7,160.8 262.2,159 L262.2,159 Q255.7,157.2 249.5,160 L247.3,160.9 Q239,164.7 231.6,170.1 L199.4,193.8 Q187.6,202.5 181.4,215.8 L180.4,218.2 Q175.3,229.2 173.2,241.1 L172.3,246 Q171.1,253 164.8,256.5 L164.8,256.5 Q158.5,260 151.9,257.4 L94.7,235.4 Q91.9,234.3 88.9,233.8 L87.5,233.6 Q86,233.4 85.8,234.9 L85.8,234.9 Q85.7,236.4 87.1,236.8 L146.4,253.5 Q150,254.6 150.4,258.3 L150.4,258.3 Q150.7,262 149.1,265.4 L145.5,272.9 Q140.2,283.7 137.4,295.4 L131.5,319.4 Q128.3,333 139.3,324.5 L139.3,324.5 Q150.4,316.1 152.2,302.2 L153.4,292 Q154.2,286.2 158.3,282.1 L158.3,282.1 Q162.4,277.9 159.9,272.7 L158.1,268.9 Q153.8,259.9 159.4,268.1 L165.8,277.6 Q169.2,282.6 174.9,285 L174.9,285 Q180.5,287.3 186.7,287.9 L194.2,288.6 Q207.8,289.9 221.5,288.9 L259.8,286.1 Q264.6,285.8 260.5,283.2 L260.5,283.2 Q256.5,280.6 252.6,283.3 L252.3,283.5 Q248.1,286.3 248.8,281.3 L250.1,271.4 Q250.8,266.8 247.8,263.2 L247.8,263.2 Q244.8,259.6 243.5,264.1 L243.2,265.1 Q241.6,270.7 244.8,275.6 L245.5,276.6 Q249.3,282.6 242.4,280.9 L204.9,271.9 Q194.5,269.4 188.1,260.9 L185.4,257.2 Q181.7,252.3 180.9,246.3 L180.6,243.6 Q180.1,240.2 181.6,237.1 L181.7,236.9 Q183.1,234 186.4,233.5 L186.4,233.5 Q189.6,233 191.3,235.8 L194.2,240.9 Q198.3,248 205.9,251 L205.9,251 Q213.5,253.9 221.4,251.7 L231.2,249.1 Q245.3,245.2 258.5,239 L267.3,234.8 Q271.7,232.8 275.5,235.8 L275.5,235.8 Q279.3,238.8 278.8,243.7 L278.7,245.3 Q278,251.8 274,256.9 L257.2,277.9 Q248.5,288.7 241.7,301 L241.7,301 Q235,313.2 223.5,321 L200,336.7 Q192.7,341.6 191.2,350.2 L191,351.7 Q189.7,358.9 186.1,365.2 L186.1,365.2 Q182.5,371.6 188.9,368.1 L196.2,364.2 Q210,356.8 221.6,346.5 L227.2,341.4 Q244.5,326 257.4,306.8 L280.9,271.9 Q289.4,259.2 291.8,244.1 L293.5,233.7 Q294.3,229 292.3,224.8 L292.3,224.8 Q290.3,220.5 286.2,218 L285.9,217.8 Q281.4,215.1 278.5,219.4 L274.4,225.4 Q267.4,235.8 278.2,229.3 L294.1,219.7 Q298.5,217.1 301.4,221.3 L301.4,221.3 Q304.3,225.6 304.5,230.8 L307.6,284.4 Q307.9,290.6 306.5,296.7 L306.5,296.7 Q305.1,302.8 299.1,304.5 L298.9,304.6 Q292.6,306.4 287.9,310.8 L286.1,312.5 Q279.6,318.5 279,309.6 L278.2,294.6 Q277.6,285 279.2,275.5 L280.7,266.1"
        },
        "images": {
          "medium": "assets/img/looker-chair-medium.webp",
          "w": 600,
          "h": 800,
          "full": "assets/img/looker-chair-full.webp"
        },
        "gallery": [
          {
            "type": "image",
            "pos": [
              1,
              1
            ],
            "medium": "assets/img/looker-chair-2-medium.webp",
            "w": 600,
            "h": 800,
            "full": "assets/img/looker-chair-2-full.webp"
          },
          {
            "type": "image",
            "pos": [
              1,
              2
            ],
            "medium": "assets/img/looker-chair-3-medium.webp",
            "w": 600,
            "h": 800,
            "full": "assets/img/looker-chair-3-full.webp"
          },
          {
            "type": "image",
            "wide": true,
            "medium": "assets/img/looker-chair-4-medium.webp",
            "w": 600,
            "h": 222,
            "full": "assets/img/looker-chair-4-full.webp"
          }
        ]
      },
      {
        "id": "bottle-fifo",
        "title": "Fast FIFO",
        "year": 2026,
        "category": "Retail tool",
        "size": "small",
        "blurb": "A café restocking tool that draws a whole row of bottles forward at once, so new stock goes in behind.",
        "intro": "",
        "process": "",
        "materials": [
          "Corrugated plastic",
          "Sheet metal",
          "Plasticine"
        ],
        "sketch": {
          "viewBox": "0 0 400 400",
          "path": "M139.5,259.3 L126.1,256.6 Q112.8,253.9 108,241.1 L107.8,240.5 Q102.8,227.1 101.7,212.9 L97.5,156.9 Q96.9,148.3 100.2,140.4 L102.1,135.8 Q103.5,132.5 107.1,131.9 L107.1,131.9 Q110.6,131.4 113.5,133.6 L113.8,133.8 Q116.9,136.3 119,139.7 L143.3,178.6 Q145,181.3 147.4,183.4 L147.4,183.4 Q149.8,185.5 153,185.7 L155.6,185.8 Q161.3,186.2 166.9,184.9 L202.8,176.6 Q218.4,173 234.4,172.2 L274.1,170.1 Q290.1,169.2 305.8,172.1 L325.5,175.7 Q341.3,178.6 350.1,165.2 L352.2,162.1 Q361.1,148.7 374.6,140.2 L385.1,133.6 Q398.6,125 382.6,125.6 L376.1,125.9 Q360.1,126.5 349.7,138.6 L342.3,147.2 Q334.4,156.3 324,162.4 L321,164.1 Q313.5,168.5 304.9,168.4 L304.9,168.4 Q296.2,168.4 288.5,164.6 L278.9,159.9 Q272.7,156.8 265.8,156 L265.8,156 Q259,155.2 252.1,155.8 L204.4,160.3 Q189.8,161.6 175.7,166 L170,167.8 Q161.7,170.3 154.5,165.4 L154.5,165.4 Q147.4,160.5 143,153 L129.4,129.9 Q127.1,126 122.9,124.3 L122.9,124.3 Q118.7,122.7 116.8,126.7 L115.4,129.6 Q112.1,136.6 110.9,144.2 L102.2,198.5 Q99.7,214.3 83.9,217.1 L63.7,220.8 Q48,223.7 34,231.5 L13.8,242.8 Q8.1,246 5.3,252 L4.6,253.7 Q2.6,258 7.2,259.3 L7.2,259.3 Q11.9,260.5 16.4,258.9 L41.3,250.4 Q56.5,245.2 72.3,242.9 L154.4,231 Q164.1,229.6 172.1,224.1 L178.5,219.7 Q180.1,218.6 179.3,216.8 L179.3,216.8 Q178.5,215 176.6,214.8 L173.2,214.4 Q168.2,213.7 165,217.6 L164.1,218.7 Q161.7,221.5 162.7,225 L162.7,225 Q163.7,228.5 167.4,228.6 L173.1,228.7 Q180.6,228.9 187.1,225.2 L190,223.5 Q193.6,221.4 195.5,217.7 L195.5,217.7 Q197.4,214 193.5,212.6 L189.8,211.3 Q184.2,209.4 179.2,212.7 L178.6,213 Q174.2,215.9 172.4,220.9 L172.4,220.9 Q170.7,225.8 175.8,226.8 L181.5,227.9 Q186.2,228.9 190.2,226.2 L190.6,225.9 Q194.2,223.5 195.5,219.4 L196.2,217.2 Q196.9,215.2 196.4,213.2 L196.4,213.2 Q196,211.2 194.1,210.4 L191.6,209.4 Q187.1,207.6 183.3,210.4 L181.8,211.5 Q176.5,215.4 174.4,221.6 L173,226 Q171.5,230.6 175,233.7 L175,233.7 Q178.6,236.9 183.4,237.5 L183.6,237.5 Q188.5,238.1 191.5,234.1 L193.3,231.6 Q196.6,227.3 196.5,221.9 L196.5,220.8 Q196.4,216.5 193.8,213.2 L193.8,213.2 Q191.2,209.8 187,209.1 L184.7,208.7 Q180.2,208 177.5,211.6 L177.5,211.6 Q174.9,215.3 174.7,219.8 L174.5,222.6 Q174.2,229.9 179.5,235 L187.9,243 Q191.4,246.3 195.4,243.5 L195.4,243.5 Q199.3,240.6 200.2,235.8 L201.1,231.4 Q202.1,226.1 200.1,221 L199.8,220.1 Q198.2,215.9 194.2,214 L194.2,214 Q190.2,212.1 193.9,214.5 L199.1,217.9 Q203.4,220.6 208.5,221.2 L208.5,221.2 Q213.5,221.7 217.4,218.4 L218.9,217.1 Q224.3,212.5 231.1,210.7 L272,199.7 Q278.4,198 279.3,204.5 L279.3,204.5 Q280.2,211.1 273.6,211.4 L268.9,211.6 Q257.7,212.2 246.9,215.5 L224.7,222.4 Q209.4,227.2 193.6,229.6 L155.7,235.4 Q139.9,237.9 124.4,242.1 L101.3,248.3 Q85.9,252.5 69.9,253.9 L42.8,256.1 Q31.7,257 21.2,260.4 L21.2,260.4 Q10.7,263.8 21.6,262 L85.5,251.2 Q101.3,248.5 116.3,254.1 L126.1,257.8 Q133,260.4 136.7,266.9 L136.7,266.9 Q140.4,273.3 147.8,274 L222.7,280.8 Q238.7,282.3 254.6,280.8 L297.4,276.8 Q313.4,275.3 329.4,275.1 L360.3,274.6 Q376.3,274.4 379.7,258.8 L394.2,192.3 Q397.6,176.7 398.3,160.7 L399.6,129.1"
        },
        "images": {
          "cutout": true,
          "medium": "assets/img/bottle-fifo-medium.webp",
          "w": 600,
          "h": 233,
          "full": "assets/img/bottle-fifo-full.webp"
        },
        "gallery": [
          {
            "type": "image",
            "pos": [
              1,
              1
            ],
            "medium": "assets/img/bottle-fifo-2-medium.webp",
            "w": 600,
            "h": 800,
            "full": "assets/img/bottle-fifo-2-full.webp"
          },
          {
            "type": "image",
            "pos": [
              1,
              2
            ],
            "medium": "assets/img/bottle-fifo-3-medium.webp",
            "w": 600,
            "h": 450,
            "crop": {
              "ratio": 0.75,
              "x": 50,
              "y": 50
            },
            "full": "assets/img/bottle-fifo-3-full.webp"
          },
          {
            "type": "image",
            "wide": true,
            "medium": "assets/img/bottle-fifo-4-medium.webp",
            "w": 600,
            "h": 417,
            "full": "assets/img/bottle-fifo-4-full.webp"
          }
        ]
      },
      "many-boxes",
      "column-kilo",
      "relief-study",
      {
        "id": "key-hook",
        "title": "Key hook",
        "year": 2026,
        "category": "Wall fitting",
        "size": "small",
        "blurb": "",
        "intro": "An Illustrator exercise: something that holds something.",
        "process": "",
        "materials": [
          "0.5mm aluminium",
          "Laser cut"
        ],
        "images": {
          "medium": "assets/img/key-hook-medium.webp",
          "full": "assets/img/key-hook-full.webp",
          "w": 600,
          "h": 800
        },
        "gallery": [
          {
            "type": "image",
            "medium": "assets/img/key-hook-3-medium.webp",
            "full": "assets/img/key-hook-3-full.webp",
            "w": 600,
            "h": 800,
            "caption": "",
            "pos": [
              1,
              1
            ]
          },
          {
            "type": "image",
            "medium": "assets/img/key-hook-2-medium.webp",
            "full": "assets/img/key-hook-2-full.webp",
            "w": 600,
            "h": 800,
            "caption": "",
            "pos": [
              1,
              2
            ]
          },
          {
            "type": "image",
            "medium": "assets/img/key-hook-5-medium.webp",
            "full": "assets/img/key-hook-5-full.webp",
            "w": 600,
            "h": 801,
            "caption": "Cardboard mock-up",
            "pos": [
              2,
              1
            ]
          },
          {
            "type": "image",
            "medium": "assets/img/key-hook-4-medium.webp",
            "full": "assets/img/key-hook-4-full.webp",
            "w": 600,
            "h": 450,
            "caption": "The laser-cut blank, before folding",
            "pos": [
              2,
              2
            ]
          }
        ],
        "sketch": {
          "viewBox": "0 0 400 533",
          "path": "M163.6,337.6 L190.6,147.1 Q195.6,112.4 199.2,147.2 L204.9,202.8 Q208.5,237.7 192.8,269 L178.9,296.8 Q163.2,328.1 176.8,295.9 L223.3,186 Q236.9,153.8 232.5,188.5 L225.2,247.6 Q223.9,257.6 216.2,264.2 L214.3,265.8 Q208.4,270.7 208.2,278.3 L208.2,278.7 Q207.9,285.9 214.7,288.5 L215.2,288.6 Q221.5,291 228,289.5 L228,289.5 Q234.5,288.1 234.7,281.4 L234.8,279.9 Q235,271.7 236.8,279.7 L244.3,313.6 Q248.3,331.9 250.4,350.5 L251,356.3 Q252.4,369.1 257.6,380.8 L258.4,382.6 Q262.8,392.5 264.5,381.8 L264.7,380.9 Q266.2,371 260.7,362.7 L260.7,362.7 Q255.1,354.3 254,344.4 L252.3,329.4 Q251.7,324.6 246.9,324.7 L246.9,324.7 Q242,324.8 240.3,329.4 L237.8,336.1 Q233.6,347.3 235.3,359.2 L240.5,394.6 Q241.6,401.7 241,408.9 L241,408.9 Q240.3,416 239.6,408.9 L232.2,343.1 Q231.9,340.3 230.1,338.1 L230.1,338.1 Q228.3,336 229.7,333.5 L231.6,330.4 Q235,324.8 232.4,318.9 L223.8,299.1 Q221,292.7 221.4,299.7 L221.4,299.7 Q221.7,306.7 219.8,313.5 L216.5,325 Q211.3,343.2 209.4,362.1 L205.5,399.2 Q205.3,401 203.7,400 L203.7,400 Q202.1,399.1 202,397.2 L201.2,385.9 Q200.2,372.7 203.4,359.9 L204.5,355.3 Q208.7,338.6 206.3,321.6 L205.1,313.3 Q203.8,304.5 206.4,296.1 L208.9,287.6"
        }
      }
    ],
    "studies": {
      "intro": "Course work from my industrial design degree, year by year.",
      "years": [
        {
          "id": "year-1",
          "title": "Year one",
          "blurb": "",
          "courses": [
            {
              "id": "structure-function-form",
              "title": "Studio: Structure. Function. Form.",
              "short": "Structure. Function. Form.",
              "blurb": "",
              "works": [
                {
                  "id": "box",
                  "title": "Box",
                  "year": 2026,
                  "category": "Studio exercise",
                  "size": "small",
                  "blurb": "One box, with a different pattern cut into each of its faces.",
                  "intro": "",
                  "process": "",
                  "materials": [
                    "Mounting board"
                  ],
                  "sketch": {
                    "viewBox": "0 0 400 533",
                    "path": "M251.2,153.3 L136,333.8 Q132.2,339.7 137.5,344.3 L221.7,418.7 Q227,423.3 229.9,417 L298.7,269.7 Q301.6,263.4 298.7,257 L253.7,160.5 Q250.8,154.2 243.8,154.7 L181.8,159.5 Q174.8,160 170.6,165.6 L59.1,312.2 Q54.8,317.8 61.5,320.1 L120.1,340.4 Q126.7,342.7 120,340.8 L60.7,324.4 Q53.9,322.6 59.8,326.4 L148.5,384.6 Q154.4,388.5 160.5,391.8 L210.9,419"
                  },
                  "images": {
                    "medium": "assets/img/box-medium.jpg",
                    "full": "assets/img/box-full.jpg",
                    "w": 600,
                    "h": 800
                  },
                  "gallery": [
                    {
                      "type": "image",
                      "medium": "assets/img/box-2-medium.jpg",
                      "full": "assets/img/box-2-full.jpg",
                      "w": 600,
                      "h": 801,
                      "caption": "",
                      "pos": [
                        1,
                        1
                      ]
                    },
                    {
                      "type": "image",
                      "medium": "assets/img/box-3-medium.jpg",
                      "full": "assets/img/box-3-full.jpg",
                      "w": 600,
                      "h": 801,
                      "caption": "",
                      "pos": [
                        1,
                        2
                      ]
                    }
                  ]
                },
                {
                  "id": "many-boxes",
                  "title": "Many boxes",
                  "year": 2026,
                  "category": "Studio exercise",
                  "size": "small",
                  "blurb": "Several boxes in one body, set around a curve the whole thing rocks on.",
                  "intro": "",
                  "process": "",
                  "materials": [
                    "Mounting board",
                    "Bamboo skewer"
                  ],
                  "sketch": {
                    "viewBox": "0 0 400 533",
                    "path": "M47.8,233.9 L302.8,448.9 Q333.3,474.7 320.7,436.7 L230.9,166.9 Q223.4,144.1 199.4,146.3 L191.8,147 Q175.5,148.6 159.5,152.2 L159.5,152.2 Q143.6,155.9 128.8,163 L126.9,163.8 Q110.3,171.8 94.4,180.9 L81.1,188.5 Q70.3,194.7 61.6,203.6 L60.5,204.7 Q52.8,212.5 50.2,223.1 L47.7,233.8"
                  },
                  "images": {
                    "medium": "assets/img/many-boxes-medium.webp",
                    "full": "assets/img/many-boxes-full.webp",
                    "w": 600,
                    "h": 800
                  },
                  "gallery": [
                    {
                      "type": "image",
                      "pos": [
                        1,
                        1
                      ],
                      "medium": "assets/img/many-boxes-3-medium.webp",
                      "w": 600,
                      "h": 800,
                      "full": "assets/img/many-boxes-3-full.webp"
                    },
                    {
                      "type": "image",
                      "medium": "assets/img/many-boxes-4-medium.webp",
                      "w": 600,
                      "h": 800,
                      "full": "assets/img/many-boxes-4-full.webp",
                      "pos": [
                        1,
                        2
                      ]
                    },
                    {
                      "type": "image",
                      "medium": "assets/img/many-boxes-2.gif",
                      "full": "assets/img/many-boxes-2.gif",
                      "w": 900,
                      "h": 1200,
                      "caption": "",
                      "wide": true
                    }
                  ]
                },
                {
                  "id": "work-2",
                  "title": "Column",
                  "year": 2026,
                  "category": "Studio exercise",
                  "size": "small",
                  "blurb": "",
                  "intro": "",
                  "process": "",
                  "materials": [
                    "Mounting board"
                  ],
                  "images": {
                    "medium": "assets/img/work-2-2-medium.jpg",
                    "full": "assets/img/work-2-2-full.jpg",
                    "w": 600,
                    "h": 801
                  },
                  "gallery": [
                    {
                      "type": "image",
                      "medium": "assets/img/work-2-6-medium.webp",
                      "full": "assets/img/work-2-6-full.webp",
                      "w": 600,
                      "h": 800,
                      "caption": "",
                      "wide": true
                    },
                    {
                      "type": "image",
                      "medium": "assets/img/work-2-3-medium.jpg",
                      "full": "assets/img/work-2-3-full.jpg",
                      "w": 600,
                      "h": 800,
                      "caption": "",
                      "pos": [
                        2,
                        1
                      ]
                    },
                    {
                      "type": "image",
                      "medium": "assets/img/work-2-4-medium.webp",
                      "full": "assets/img/work-2-4-full.webp",
                      "w": 600,
                      "h": 800,
                      "caption": "",
                      "pos": [
                        2,
                        2
                      ]
                    }
                  ],
                  "sketch": {
                    "viewBox": "0 0 400 534",
                    "path": "M200.4,95.3 L224.3,94.5 L222.9,109.5 L197.6,106 L196.3,123.3 L219.6,122.2 L216.8,143.8 L192.5,134 L194.3,148.1 L216.2,153.9 L217,172.5 L193,159.6 L194.1,179.5 L215.2,189.3 L214.5,207.7 L195.2,193.9 L194.9,208.1 L214.2,220.6 L219,236.1 L193.5,219.4 L193.4,240.4 L215.5,247.4 L220.4,267.1 L190.4,249.7 L195.4,273.1 L221.2,277.3 L222.5,300.9 L196,283 L196,299.2 L221,316.6 L213.5,332.2 L197,310.8 L191,332.9 L213.3,341.5 L218,361.1 L188.7,344.2 L192.1,363.1 L215.6,374.6 L216.7,395.3 L193.7,373 L193.7,391.4 L218.4,407.3 L217,430.7 L191.5,402.8 L191.4,425.5 L214.9,441.1 L216.1,465.7 L191.6,439.7 L191.6,460.9"
                  }
                },
                {
                  "id": "column-kilo",
                  "title": "Column for a kilo",
                  "year": 2026,
                  "category": "Studio exercise",
                  "size": "small",
                  "blurb": "A column of card strips laid one above the next, standing under a kilo.",
                  "intro": "",
                  "process": "",
                  "materials": [
                    "Mounting board"
                  ],
                  "sketch": {
                    "viewBox": "0 0 400 533",
                    "path": "M148.6,39.4 L195.2,26.1 L243.9,34.2 L152.2,45 L148.9,63.8 L191.1,53.3 L251.7,57.3 L248.5,78.6 L184.3,76.8 L155.7,86.5 L206.5,84.7 L248.2,97.9 L209.9,99.1 L154.8,110.1 L237.4,101.1 L257.2,121.9 L155.5,123.4 L246.7,122.5 L255.1,141.1 L152.6,140.8 L154.1,157 L246.9,151.9 L247.4,167 L189.9,166.5 L157.6,175.8 L158.1,193.6 L198,189.1 L251.1,182.5 L260.6,206.3 L204.6,209 L158.3,203.7 L155.2,219.8 L201.2,226.1 L256.5,227.3 L255.5,246.5 L197.1,237.4 L158.2,241.5 L165,262.3 L199.9,260.8 L247.8,253.6 L247.8,273.7 L199.3,281.4 L162.3,279.1 L155.7,296.8 L195.7,303.1 L254.8,293.9 L262.7,310.6 L196,326.1 L153.3,311.7 L155,324.8 L199.4,335.4 L261.6,333 L235,345 L186.4,356.4 L154.1,343.3 L160.4,364.8 L188.4,371 L244,364.7 L257.5,358.7 L255.6,382.2 L215.6,395 L176.1,393.4 L159.6,385.2 L160.5,400 L195.5,413.9 L248.2,408.8 L261.5,401.8 L262.7,418.4 L237.4,430.9 L200.5,430.3 L157.3,416.4 L159.4,435 L191.3,445 L228,440.5 L261,435.7 L260.3,456.6 L218.4,469.1 L182.3,468.1 L160.2,449.4 L160.5,463.8 L197.2,483.5 L245.2,482.9 L264.6,469.6 L263.8,489.8 L225.2,506.4 L187.4,508.2 L163.9,489.6"
                  },
                  "images": {
                    "medium": "assets/img/column-kilo-medium.webp",
                    "w": 600,
                    "h": 800,
                    "full": "assets/img/column-kilo-full.webp"
                  },
                  "gallery": [
                    {
                      "type": "image",
                      "pos": [
                        1,
                        1
                      ],
                      "medium": "assets/img/column-kilo-2-medium.webp",
                      "w": 600,
                      "h": 800,
                      "full": "assets/img/column-kilo-2-full.webp"
                    },
                    {
                      "type": "image",
                      "pos": [
                        1,
                        2
                      ],
                      "medium": "assets/img/column-kilo-3-medium.webp",
                      "w": 600,
                      "h": 800,
                      "full": "assets/img/column-kilo-3-full.webp"
                    }
                  ]
                },
                {
                  "id": "beam",
                  "title": "Beam",
                  "year": 2026,
                  "category": "Studio exercise",
                  "size": "small",
                  "blurb": "A card beam crossing the room over a doorway.",
                  "intro": "",
                  "process": "",
                  "materials": [
                    "Mounting board"
                  ],
                  "images": {
                    "medium": "assets/img/beam-medium.jpg",
                    "full": "assets/img/beam-full.jpg",
                    "w": 600,
                    "h": 400
                  },
                  "gallery": [
                    {
                      "type": "image",
                      "medium": "assets/img/beam-3-medium.jpg",
                      "full": "assets/img/beam-3-full.jpg",
                      "w": 600,
                      "h": 400,
                      "caption": "",
                      "wide": true
                    },
                    {
                      "type": "image",
                      "medium": "assets/img/beam-4-medium.jpg",
                      "full": "assets/img/beam-4-full.jpg",
                      "w": 600,
                      "h": 400,
                      "caption": "",
                      "pos": [
                        2,
                        1
                      ]
                    },
                    {
                      "type": "image",
                      "medium": "assets/img/beam-2-medium.jpg",
                      "full": "assets/img/beam-2-full.jpg",
                      "w": 600,
                      "h": 899,
                      "caption": "",
                      "pos": [
                        2,
                        2
                      ]
                    }
                  ],
                  "sketch": {
                    "viewBox": "0 0 400 267",
                    "path": "M380.8,5.4 L374.5,87.7 Q372.8,108.6 352,106.2 L330.3,103.6 Q309.4,101.2 288.5,100.1 L257.4,98.6 Q236.5,97.6 215.5,98.6 L182.4,100.2 Q161.4,101.2 142,109.2 L141.3,109.5 Q121.9,117.6 110.2,135 L109.4,136.1 Q97.7,153.5 87.8,172 L74.9,196.2 Q67.7,209.8 59.4,222.6 L59.4,222.6 Q51,235.5 50.1,250.8 L49,267"
                  }
                },
                {
                  "id": "negative-space",
                  "title": "Negative space",
                  "year": 2026,
                  "category": "Studio exercise",
                  "size": "small",
                  "blurb": "The space between a face and the phone it's scrolling.",
                  "intro": "",
                  "process": "",
                  "materials": [
                    "Mounting board"
                  ],
                  "sketch": {
                    "viewBox": "0 0 400 599",
                    "path": "M86.1,114.7 L92.8,119.3 Q99.6,123.9 102.4,131.6 L103.2,133.9 Q106.1,141.7 105.6,150 L105.6,150 Q105.2,158.3 104.3,166.5 L104,169.6 Q103.4,175.6 101.6,181.5 L101.6,181.5 Q99.8,187.3 100.8,193.3 L101.2,195.6 Q102.1,201.1 100,206.3 L100,206.3 Q97.9,211.5 98.2,217.1 L98.4,221.2 Q98.9,231 99.7,240.7 L99.9,243.4 Q100.6,252.6 91.7,255.3 L86.8,256.8 Q82.8,258 79.4,260.3 L79.1,260.4 Q75.9,262.6 74.7,266.3 L74.7,266.3 Q73.4,270 71.5,273.3 L71.1,274 Q68.8,278 64.2,278.2 L59.9,278.4 Q55.7,278.7 59.1,281.2 L59.1,281.2 Q62.5,283.8 61.3,287.9 L60.3,291.2 Q58.1,298.6 52.7,304.1 L52.5,304.3 Q46.9,310.1 38.8,310.4 L24.9,311"
                  },
                  "images": {
                    "medium": "assets/img/negative-space-medium.webp",
                    "w": 600,
                    "h": 899,
                    "full": "assets/img/negative-space-full.webp"
                  },
                  "gallery": [
                    {
                      "type": "image",
                      "pos": [
                        1,
                        1
                      ],
                      "medium": "assets/img/negative-space-2-medium.webp",
                      "w": 600,
                      "h": 400,
                      "full": "assets/img/negative-space-2-full.webp"
                    },
                    {
                      "type": "image",
                      "pos": [
                        1,
                        2
                      ],
                      "medium": "assets/img/negative-space-3-medium.webp",
                      "w": 600,
                      "h": 400,
                      "full": "assets/img/negative-space-3-full.webp"
                    },
                    {
                      "type": "image",
                      "wide": true,
                      "caption": "",
                      "medium": "assets/img/negative-space-4-medium.webp",
                      "w": 600,
                      "h": 401,
                      "full": "assets/img/negative-space-4-full.webp"
                    }
                  ]
                },
                {
                  "id": "chair-transformation",
                  "title": "Chair transformation",
                  "year": 2026,
                  "category": "Studio exercise",
                  "size": "small",
                  "blurb": "Green bouquet.",
                  "intro": "",
                  "process": "",
                  "materials": [
                    "Mounting board"
                  ],
                  "images": {
                    "medium": "assets/img/chair-transformation-medium.webp",
                    "full": "assets/img/chair-transformation-full.webp",
                    "w": 600,
                    "h": 801
                  },
                  "gallery": [
                    {
                      "type": "image",
                      "medium": "assets/img/chair-transformation-2-medium.webp",
                      "full": "assets/img/chair-transformation-2-full.webp",
                      "w": 600,
                      "h": 801,
                      "caption": "",
                      "wide": true
                    },
                    {
                      "type": "image",
                      "medium": "assets/img/chair-transformation-3.webp",
                      "full": "assets/img/chair-transformation-3.webp",
                      "w": 1200,
                      "h": 1602,
                      "caption": "",
                      "pos": [
                        2,
                        1
                      ]
                    }
                  ],
                  "sketch": {
                    "viewBox": "0 0 400 534",
                    "path": "M190.5,107.5 L201.9,106.7 Q210,106.2 211.5,114.2 L211.5,114.2 Q213.1,122.2 215.9,129.9 L216.3,130.9 Q219.6,139.6 226.6,133.5 L232.1,128.9 Q239.9,122.2 237,132.1 L237,132.1 Q234.1,142 234.2,152.4 L234.2,152.8 Q234.3,163.6 235.2,174.3 L235.7,179.9 Q236.4,189 240.9,196.9 L240.9,196.9 Q245.3,204.8 251,211.9 L256.6,218.8 Q261.7,225.2 254.6,229.4 L254.6,229.4 Q247.5,233.6 241.4,228.1 L238.4,225.3 Q229.3,217.1 237,226.7 L250,242.8 Q256,250.3 257.5,259.9 L257.5,259.9 Q259,269.4 249.3,269.3 L249,269.3 Q239,269.3 233.8,260.7 L232.5,258.6 Q226.1,247.8 228.5,235.6 L230.4,226 Q232,217.6 225.9,211.6 L223.2,208.9 Q219.8,205.5 216.1,202.6 L216.1,202.6 Q212.4,199.6 211.2,195 L210.6,192.6 Q209,186.2 202.5,187 L202.5,187 Q195.9,187.8 191.6,192.8 L182.3,203.4 Q177.1,209.3 182.2,215.2 L182.2,215.2 Q187.2,221.2 191.4,227.9 L192.7,230.1 Q196.5,236 194.7,242.9 L194.7,242.9 Q192.9,249.7 185.9,250.3 L179,251 Q165,252.3 171.3,239.7 L173.6,235.1 Q182.2,217.9 187.8,199.6 L188.8,196.3 Q195.4,174.6 184.6,194.5 L153.7,251.4 Q151.1,256.2 148.4,260.8 L148.4,260.8 Q145.6,265.4 149.3,269.3 L178,299.6 Q204.4,327.3 230.8,299.6 L230.8,299.6 Q257.2,272 254.5,310.1 L242.9,471.5 Q241.6,490.2 225.4,499.6 L225.4,499.6 Q209.2,509 193.3,499 L192.9,498.8 Q176.6,488.5 173.6,469.5 L148.4,314.2 Q142.1,274.7 172,301.2 L173.2,302.3 Q203.2,328.7 204.2,368.7 L207.1,496.5"
                  }
                }
              ]
            },
            {
              "id": "studio-a",
              "title": "Studio A",
              "blurb": "",
              "works": [
                {
                  "id": "frozen-motion",
                  "title": "Frozen motion",
                  "year": 2026,
                  "category": "Studio exercise",
                  "size": "small",
                  "blurb": "A pair of jeans caught mid-step, hung from a cord with the body taken out of them.",
                  "intro": "",
                  "process": "",
                  "materials": [
                    "Jeans",
                    "Cord"
                  ],
                  "images": {
                    "medium": "assets/img/frozen-motion-medium.webp",
                    "full": "assets/img/frozen-motion-full.webp",
                    "w": 600,
                    "h": 801
                  },
                  "gallery": [
                    {
                      "type": "image",
                      "medium": "assets/img/frozen-motion-2-medium.webp",
                      "full": "assets/img/frozen-motion-2-full.webp",
                      "w": 600,
                      "h": 849,
                      "caption": "",
                      "wide": true
                    }
                  ]
                }
              ]
            },
            {
              "id": "technology",
              "title": "Technology",
              "blurb": "",
              "works": []
            },
            {
              "id": "drawing",
              "title": "Drawing",
              "blurb": "",
              "works": [
                {
                  "id": "milo-study",
                  "title": "Drawing 1",
                  "year": 2026,
                  "category": "Drawing exercise",
                  "size": "small",
                  "blurb": "Pencil, from a photograph.",
                  "intro": "",
                  "process": "",
                  "materials": [],
                  "sketch": {
                    "viewBox": "0 0 400 533",
                    "path": "M234.1,34.4 L236.4,36.8 Q238.7,39.2 242,40.1 L250.7,42.6 Q262.7,45.9 271.5,54.7 L271.8,54.9 Q281,64 285.9,75.8 L287,78.4 Q290.8,87.7 291.8,97.8 L291.8,97.8 Q292.7,107.9 292.8,118 L293,141.2 Q293.1,147.5 291.2,153.6 L291.2,153.6 Q289.3,159.6 293.3,164.5 L314.7,190.8 Q320.4,197.8 328.1,202.5 L328.1,202.5 Q335.7,207.2 339.1,215.6 L350.5,244.1 Q351.6,246.7 350.3,249.3 L350.3,249.3 Q349.1,251.9 346.6,253.2 L321.6,266.6 Q317.4,268.9 312.8,269.6 L312.8,269.6 Q308.2,270.4 305.6,266.4 L304.6,264.8 Q301.2,259.6 296.1,263.3 L294.9,264.2 Q291.1,267 286.4,267.5 L286.4,267.5 Q281.7,267.9 278.7,271.6 L253.8,301.9 Q248,308.9 250.7,317.5 L250.7,317.5 Q253.4,326.2 253.2,335.2 L253.1,344 Q252.7,361.8 259.9,378.1 L264.9,389.3 Q272.5,406.6 284.5,421.4 L287.7,425.2 Q299.7,440 306.5,457.7 L313.9,476.9"
                  },
                  "images": {
                    "medium": "assets/img/milo-study-medium.webp",
                    "w": 600,
                    "h": 800,
                    "full": "assets/img/milo-study-full.webp"
                  },
                  "gallery": [
                    {
                      "type": "image",
                      "pos": [
                        1,
                        1
                      ],
                      "medium": "assets/img/milo-study-2-medium.webp",
                      "w": 600,
                      "h": 799,
                      "full": "assets/img/milo-study-2-full.webp"
                    },
                    {
                      "type": "image",
                      "pos": [
                        1,
                        2
                      ],
                      "caption": "The reference.",
                      "medium": "assets/img/milo-study-3-medium.webp",
                      "w": 600,
                      "h": 894,
                      "crop": {
                        "ratio": 0.751,
                        "x": 50,
                        "y": 50
                      },
                      "full": "assets/img/milo-study-3-full.webp"
                    }
                  ]
                },
                {
                  "id": "relief-study",
                  "title": "Drawing 2",
                  "year": 2026,
                  "category": "Drawing exercise",
                  "size": "small",
                  "blurb": "Charcoal, from a photograph.",
                  "intro": "",
                  "process": "",
                  "materials": [],
                  "sketch": {
                    "viewBox": "0 0 400 534",
                    "path": "M267.2,119.4 L255.6,119.7 Q247.7,119.9 240.5,123.1 L240.5,123.1 Q233.3,126.2 228.5,132.4 L228.5,132.4 Q223.6,138.7 221.6,146.3 L220.2,151.4 Q219,155.9 214.4,156.1 L212,156.3 Q209.8,156.4 209.8,158.7 L209.8,158.7 Q209.7,160.9 207.6,161.6 L205.5,162.3 Q201.3,163.6 200.1,167.9 L196.2,181.3"
                  },
                  "images": {
                    "medium": "assets/img/relief-study-medium.webp",
                    "w": 600,
                    "h": 801,
                    "full": "assets/img/relief-study-full.webp"
                  },
                  "gallery": [
                    {
                      "type": "image",
                      "pos": [
                        1,
                        1
                      ],
                      "caption": "The reference.",
                      "medium": "assets/img/relief-study-3-medium.webp",
                      "w": 600,
                      "h": 600,
                      "crop": {
                        "ratio": 0.75,
                        "x": 50,
                        "y": 50
                      },
                      "full": "assets/img/relief-study-3-full.webp"
                    },
                    {
                      "type": "image",
                      "pos": [
                        1,
                        2
                      ],
                      "medium": "assets/img/relief-study-2-medium.webp",
                      "w": 600,
                      "h": 800,
                      "full": "assets/img/relief-study-2-full.webp"
                    },
                    {
                      "type": "image",
                      "pos": [
                        2,
                        1
                      ],
                      "medium": "assets/img/relief-study-4-medium.webp",
                      "w": 600,
                      "h": 800,
                      "full": "assets/img/relief-study-4-full.webp"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  };

  try {
    if (window.location.search.indexOf("preview=1") > -1) {
      var draft = window.sessionStorage.getItem("studio-preview");
      if (draft) return JSON.parse(draft);
    }
  } catch (e) { /* no preview available; fall through to the real data */ }

  return published;
})();
