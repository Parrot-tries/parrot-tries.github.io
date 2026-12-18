/* ------------------------------------------------------------------
   Page logic: draws every section from config.js, runs the clocks,
   the scroll reveals, the cursor, the copy button and the nav state.
------------------------------------------------------------------ */
(function () {
  "use strict";

  /* config.js declares SITE_CONFIG with const, so it is a global binding
     and not a property on window. Read the binding itself. */
  var C = typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG : window.SITE_CONFIG;
  if (!C) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) {
    return document.getElementById(id);
  };

  /* Brand marks from Simple Icons (CC0). Each plate and row carries its
     own brand colour, so the rig reads as the actual tools rather than a
     grey icon set. */
  var MARKS = [
    { name: "HTML", color: "#e34f26", path: "M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z" },
    { name: "CSS", color: "#1572b6", path: "M0 0v20.16A3.84 3.84 0 0 0 3.84 24h16.32A3.84 3.84 0 0 0 24 20.16V3.84A3.84 3.84 0 0 0 20.16 0Zm14.256 13.08c1.56 0 2.28 1.08 2.304 2.64h-1.608c.024-.288-.048-.6-.144-.84-.096-.192-.288-.264-.552-.264-.456 0-.696.264-.696.84-.024.576.288.888.768 1.08.72.288 1.608.744 1.92 1.296q.432.648.432 1.656c0 1.608-.912 2.592-2.496 2.592-1.656 0-2.4-1.032-2.424-2.688h1.68c0 .792.264 1.176.792 1.176.264 0 .456-.072.552-.24.192-.312.24-1.176-.048-1.512-.312-.408-.912-.6-1.32-.816q-.828-.396-1.224-.936c-.24-.36-.36-.888-.36-1.536 0-1.44.936-2.472 2.424-2.448m5.4 0c1.584 0 2.304 1.08 2.328 2.64h-1.608c0-.288-.048-.6-.168-.84-.096-.192-.264-.264-.528-.264-.48 0-.72.264-.72.84s.288.888.792 1.08c.696.288 1.608.744 1.92 1.296.264.432.408.984.408 1.656.024 1.608-.888 2.592-2.472 2.592-1.68 0-2.424-1.056-2.448-2.688h1.68c0 .744.264 1.176.792 1.176.264 0 .456-.072.552-.24.216-.312.264-1.176-.048-1.512-.288-.408-.888-.6-1.32-.816-.552-.264-.96-.576-1.2-.936s-.36-.888-.36-1.536c-.024-1.44.912-2.472 2.4-2.448m-11.031.018c.711-.006 1.419.198 1.839.63.432.432.672 1.128.648 1.992H9.336c.024-.456-.096-.792-.432-.96-.312-.144-.768-.048-.888.24-.12.264-.192.576-.168.864v3.504c0 .744.264 1.128.768 1.128a.65.65 0 0 0 .552-.264c.168-.24.192-.552.168-.84h1.776c.096 1.632-.984 2.712-2.568 2.688-1.536 0-2.496-.864-2.472-2.472v-4.032c0-.816.24-1.44.696-1.848.432-.408 1.146-.624 1.857-.63" },
    { name: "JavaScript", color: "#f7df1e", path: "M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z" },
    { name: "TypeScript", color: "#3178c6", path: "M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z" },
    { name: "React", color: "#61dafb", path: "M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z" },
    { name: "Next.js", color: "#f2efe8", path: "M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245Z" },
    { name: "Tailwind", color: "#06b6d4", path: "M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z" },
    { name: "Node", color: "#5fa04e", path: "M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z M19.099,13.993 c0-1.9-1.284-2.406-3.987-2.763c-2.731-0.361-3.009-0.548-3.009-1.187c0-0.528,0.235-1.233,2.258-1.233 c1.807,0,2.473,0.389,2.747,1.607c0.024,0.115,0.129,0.199,0.247,0.199h1.141c0.071,0,0.138-0.031,0.186-0.081 c0.048-0.054,0.074-0.123,0.067-0.196c-0.177-2.098-1.571-3.076-4.388-3.076c-2.508,0-4.004,1.058-4.004,2.833 c0,1.925,1.488,2.457,3.895,2.695c2.88,0.282,3.103,0.703,3.103,1.269c0,0.983-0.789,1.402-2.642,1.402 c-2.327,0-2.839-0.584-3.011-1.742c-0.02-0.124-0.126-0.215-0.253-0.215h-1.137c-0.141,0-0.254,0.112-0.254,0.253 c0,1.482,0.806,3.248,4.655,3.248C17.501,17.007,19.099,15.91,19.099,13.993z" },
    { name: "Python", color: "#3776ab", path: "M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z" },
    { name: "Git", color: "#f05032", path: "M13.09 23.549a1.54 1.54 0 0 1-2.18 0L.451 13.089a1.54 1.54 0 0 1 0-2.179l7.191-7.19 2.733 2.733a1.85 1.85 0 0 0 .964 2.326v6.66a1.849 1.849 0 1 0 1.54 0V8.957l2.508 2.508a1.85 1.85 0 1 0 1.09-1.09l-2.634-2.634a1.85 1.85 0 0 0-2.378-2.377L8.73 2.63 10.91.451a1.54 1.54 0 0 1 2.179 0l10.459 10.46a1.54 1.54 0 0 1 0 2.179z" }
  ];

  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return ESC[c];
    });
  }

  /* Work titles are split into masked letters so the reel can lift each
     word out of its own line box, letter by letter. The aria-label on
     the heading carries the intact name for readers. */
  function splitWords(title) {
    return String(title || "").split(/\s+/).filter(Boolean);
  }

  function charSpans(word, wordIndex) {
    return Array.from(String(word))
      .map(function (ch, ci) {
        return (
          '<span class="ch" style="--wi:' + wordIndex + ";--ci:" + ci + '">' +
          esc(ch) +
          "</span>"
        );
      })
      .join("");
  }

  function titleWords(title) {
    return splitWords(title)
      .map(function (word, wi) {
        return (
          '<span class="tw" style="--wi:' + wi + '">' +
          '<span class="tw-in" aria-hidden="true">' + charSpans(word, wi) + "</span></span>"
        );
      })
      .join(" ");
  }

  /* Immersive overlay title: same letter masks, timed by the slide's
     own progress (--p) instead of the text-reveal progress (--q). */
  function immTitle(title) {
    return splitWords(title)
      .map(function (word, wi) {
        return (
          '<span class="iw"><span class="iw-in" aria-hidden="true">' +
          charSpans(word, wi) +
          "</span></span>"
        );
      })
      .join(" ");
  }

  /* Paragraph copy arrives as a curtain of words, one small lift each. */
  function wordCurtain(text) {
    return String(text || "")
      .split(/\s+/)
      .filter(Boolean)
      .map(function (word, wi) {
        return '<span class="wd" style="--wi:' + wi + '">' + esc(word) + "</span>";
      })
      .join(" ");
  }

  function outcomeItems(text) {
    return String(text || "")
      .split(/\s*·\s*/)
      .filter(Boolean)
      .map(function (part, i) {
        return '<span class="out-item" style="--oi:' + i + '"><i></i>' + esc(part) + "</span>";
      })
      .join(" ");
  }

  /* Numbers in a stat keep their sign, unit and punctuation; the digits
     themselves are tagged so the frame loop can count them up in place. */
  function statValue(v) {
    var raw = String(v == null ? "" : v);
    var out = "";
    var re = /\d+(?:,\d{3})*(?:\.\d+)?/g;
    var last = 0;
    var m;
    while ((m = re.exec(raw))) {
      out += esc(raw.slice(last, m.index));
      var text = m[0];
      var comma = text.indexOf(",") >= 0 ? "1" : "0";
      out +=
        '<span class="cnt" data-to="' + esc(text.replace(/,/g, "")) +
        '" data-comma="' + comma + '">' + esc(text) + "</span>";
      last = m.index + text.length;
    }
    out += esc(raw.slice(last));
    return out;
  }

  function slideCounts(slide) {
    if (slide.__counts) return slide.__counts;
    var list = [];
    Array.prototype.forEach.call(slide.querySelectorAll(".case-stats > div"), function (row) {
      var o = parseFloat(row.style.getPropertyValue("--o")) || 0.34;
      var s = parseFloat(row.style.getPropertyValue("--s")) || 0.24;
      Array.prototype.forEach.call(row.querySelectorAll(".cnt"), function (el) {
        list.push({
          el: el,
          to: Number(el.getAttribute("data-to")) || 0,
          comma: el.getAttribute("data-comma") === "1",
          o: o + 0.02,
          s: Math.max(0.08, s * 0.82),
          shown: el.textContent
        });
      });
    });
    slide.__counts = list;
    return list;
  }

  function setSlideCounts(slide, prog) {
    var list = slideCounts(slide);
    var p = Math.max(0, Math.min(1, prog));
    for (var i = 0; i < list.length; i += 1) {
      var c = list[i];
      var t = Math.max(0, Math.min(1, (p - c.o) / c.s));
      var eased = 1 - Math.pow(1 - t, 3);
      var n = Math.round(c.to * eased);
      var str = c.comma ? n.toLocaleString("en-US") : String(n);
      if (str !== c.shown) {
        c.shown = str;
        c.el.textContent = str;
      }
    }
  }

  /* Project accent: one hex sampled from the demo's own stylesheet, turned
     into the var pair the reel tints with. Anything else is ignored, so a
     missing value just leaves the neutral paper accent in place. */
  function accVars(hex) {
    var m = /^#([0-9a-f]{6})$/i.exec(String(hex || ""));
    if (!m) return "";
    var n = parseInt(m[1], 16);
    return (
      "--acc:#" + m[1] + ";--acc-soft:rgba(" +
      ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + ",0.16);"
    );
  }

  /* Real captures of the live demos, shot from the pages themselves. */
  var COVERS = {
    tracezero: "images/tracezero.jpg",
    signal: "images/signal.jpg",
    ghostcheck: "images/ghostcheck.jpg",
    scriptguard: "images/scriptguard.jpg",
    weather: "images/weather.jpg",
    "monsoon-ledger": "images/monsoon.jpg",
    "air-kathmandu": "images/air.jpg",
    sunline: "images/sunline.jpg",
    "game-stats": "images/game-stats.jpg",
    portfolio: "images/portfolio.jpg"
  };

  /* ---------- text ---------- */

  function renderText() {
    var p = C.person || {};

    if ($("heroStatus") && p.availability) $("heroStatus").textContent = p.availability.label;
    if ($("heroLede") && p.intro) $("heroLede").textContent = p.intro;
    if ($("heroNote") && p.heroNote) $("heroNote").textContent = p.heroNote;

    if ($("heroLinks")) {
      $("heroLinks").innerHTML = (p.socials || [])
        .filter(function (s) {
          return s.copy || (s.url && s.url.indexOf("mailto:") !== 0);
        })
        .map(function (s) {
          if (s.copy) {
            return (
              '<button class="hero-link" type="button" data-copy="' + esc(s.handle) +
              '" title="Copy my ' + esc(s.label) + ' name">' +
              esc(s.label) + "<span>" + esc(s.handle) + "</span></button>"
            );
          }
          return (
            '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' +
            esc(s.label) + "<span>" + esc(s.handle || "") + "</span></a>"
          );
        })
        .join("");
    }

    var pitch = p.pitch || "";
    if (pitch) {
      ["pitchCopy", "pitchCopyHero"].forEach(function (id) {
        var btn = $(id);
        if (!btn) return;
        btn.setAttribute("data-copy", pitch);
        btn.setAttribute("data-copy-toast", "Pitch copied. Paste it into an email.");
      });
    }

    if (C.receipts && $("receipts")) {
      $("receipts").innerHTML = C.receipts
        .map(function (r) {
          return (
            '<div class="receipt"><b>' + esc(r.value) + "</b>" +
            "<span>" + esc(r.label) + "</span></div>"
          );
        })
        .join("");
    }

    var h = C.hiring || {};
    if ($("hireKicker") && h.kicker) $("hireKicker").textContent = h.kicker;
    if ($("hireTitleA") && h.titleA) $("hireTitleA").textContent = h.titleA;
    if ($("hireTitleB") && h.titleB) $("hireTitleB").textContent = h.titleB;
    if ($("hireText") && h.text) $("hireText").textContent = h.text;
    if ($("hireMail") && p.email) {
      $("hireMail").textContent = h.mailLabel || "Email me";
      $("hireMail").href = "mailto:" + p.email;
    }
    if ($("pitchCopyLabel") && h.copyLabel) $("pitchCopyLabel").textContent = h.copyLabel;
    if ($("hireRoles") && h.roles) {
      $("hireRoles").innerHTML = h.roles
        .map(function (r) {
          return '<li><span>' + esc(r) + "</span></li>";
        })
        .join("");
    }

    var a = C.about || {};
    if ($("aboutLead")) $("aboutLead").textContent = a.lead || "";
    if ($("aboutBody")) {
      $("aboutBody").className = "about-body";
      var aboutHTML = (a.paragraphs || [])
        .map(function (t) {
          return "<p>" + esc(t) + "</p>";
        })
        .join("");
      if (a.method && a.method.length) {
        aboutHTML +=
          '<div class="about-method">' +
          '<p class="k">How I work</p><ul>' +
          a.method
            .map(function (m) {
              return "<li>" + esc(m) + "</li>";
            })
            .join("") +
          "</ul></div>";
      }
      $("aboutBody").innerHTML = aboutHTML;
    }
    if ($("aboutFacts")) {
      $("aboutFacts").innerHTML = (a.facts || [])
        .map(function (f) {
          return "<div><dt>" + esc(f.k) + "</dt><dd>" + esc(f.v) + "</dd></div>";
        })
        .join("");
    }

    if ($("nowList") && C.now) {
      $("nowList").innerHTML = (C.now.items || [])
        .map(function (i) {
          return "<div><dt>" + esc(i.k) + "</dt><dd>" + esc(i.v) + "</dd></div>";
        })
        .join("");
    }

    if ($("workIntro") && C.work) $("workIntro").textContent = C.work.intro || "";
    if ($("workList") && C.work) {
      $("workList").innerHTML = (C.work.items || [])
        .map(function (w, i) {
          var items = C.work.items || [];
          var n = String(i + 1).padStart(2, "0");
          var total = String(items.length).padStart(2, "0");
          var cover = COVERS[w.id];
          var coverHref = w.live || w.repo || "";
          var coverImg =
            '<img src="' + cover + '" alt="Screenshot of ' + esc(w.title) + '" width="1280" height="800" loading="lazy" decoding="async">';
          var firstStat = (w.stats || [])[0] || null;
          var overlayTags = (w.tags || [])
            .slice(0, 3)
            .map(function (t) {
              return "<span>" + esc(t) + "</span>";
            })
            .join("<i></i>");
          var coverHTML = cover
            ? '<figure class="work-cover">' +
              '<div class="work-cover-bar" aria-hidden="true"><i></i><i></i><i></i>' +
              "<span>" + esc(String(w.live || w.repo || "parrot-tries.github.io").replace(/^https?:\/\//, "")) + "</span>" +
              '<b class="work-cover-live"><i></i>Live capture</b></div>' +
              '<div class="work-cover-frame">' +
              (coverHref
                ? '<a class="work-cover-hit" href="' + esc(coverHref) + '" target="_blank" rel="noopener" aria-label="Open ' + esc(w.title) + ' in a new tab">' +
                  coverImg +
                  '<span class="work-cover-go" aria-hidden="true">Open project <i>↗</i></span></a>'
                : coverImg) +
              '<div class="imm-overlay" aria-hidden="true">' +
              '<span class="imm-ghost">' + n + "</span>" +
              '<span class="imm-rail imm-rail-l"></span><span class="imm-rail imm-rail-r"></span>' +
              '<div class="imm-body">' +
              '<p class="imm-meta"><span class="imm-index">' + n + ' <i>/ ' + total + '</i></span><i class="imm-line"></i><span class="imm-kind">' + esc(w.kind || "") + " · " + esc(w.year || "") + "</span>" +
              '<span class="imm-hint"><span>' + (i === items.length - 1 ? "End of the reel" : "Scroll to open the case") + "</span><i></i></span></p>" +
              '<p class="imm-title">' + immTitle(w.title) + "</p>" +
              '<p class="imm-tags"><span class="imm-idx">Case ' + n + "</span>" + overlayTags + "</p>" +
              "</div></div></div></figure>"
            : "";
          var tags = (w.tags || [])
            .map(function (t, ti) {
              return (
                '<li class="rv" style="--o:' + (0.54 + ti * 0.022).toFixed(3) +
                ";--s:0.18;--rx:0px;--ry:14px;--sc:0.18;--rz:" + (ti % 2 ? -4 : 4) + 'deg">' +
                esc(t) + "</li>"
              );
            })
            .join("");
          var link = w.live
            ? '<a class="work-link" href="' + esc(w.live) + '" target="_blank" rel="noopener">Open</a>'
            : w.repo
              ? '<a class="work-link" href="' + esc(w.repo) + '" target="_blank" rel="noopener">Source</a>'
              : '<span class="work-link is-muted">You are here</span>';
          var did = (w.did || [])
            .map(function (d, di) {
              return (
                '<li class="rv" style="--o:' + (0.47 + di * 0.022).toFixed(3) +
                ';--s:0.28;--rx:-18px;--ry:10px">' + esc(d) + "</li>"
              );
            })
            .join("");
          var stats = (w.stats || [])
            .map(function (s, si) {
              return (
                '<div class="rv" style="--o:' + (0.34 + si * 0.045).toFixed(3) +
                ';--s:0.24;--rx:0px;--ry:22px;--sc:0.08"><dt>' + esc(s.k) + "</dt><dd>" + statValue(s.v) + "</dd></div>"
              );
            })
            .join("");
          var slotHTML = cover
            ? '<div class="work-slot" aria-hidden="true">' +
              '<span class="work-halo"></span>' +
              '<span class="work-plate work-plate-a"></span>' +
              '<span class="work-plate work-plate-b"></span>' +
              '<span class="work-seal"><b>' + n + "</b><i>" + esc(w.year || "") + "</i></span>" +
              (firstStat
                ? '<span class="work-orbit work-orbit-a"><i></i><b>' + esc(firstStat.v) + "</b><em>" + esc(firstStat.k) + "</em></span>"
                : "") +
              '<span class="work-orbit work-orbit-b"><i></i><b>' + esc(w.kind || "") + "</b><em>" + esc(w.year || "") + "</em></span>" +
              "</div>"
            : "";
          return (
            '<article class="work-row work-case work-slide reveal" data-slide="' + i + '" style="' + accVars(w.acc) + '">' +
            '<div class="work-atmo" aria-hidden="true"><span class="atmo-orb atmo-orb-a"></span><span class="atmo-orb atmo-orb-b"></span><span class="atmo-grid"></span><span class="atmo-sweep"></span></div>' +
            '<span class="work-ghost" aria-hidden="true">' + n + "</span>" +
            '<div class="shell slide-grid">' +
            '<div class="slide-copy">' +
            '<p class="work-index rv" style="--o:0.02;--s:0.2;--rx:-22px;--ry:0px;--sc:0.04">' + n + ' <i>/ ' + total + "</i></p>" +
            '<div class="work-head"><div>' +
            '<h3 aria-label="' + esc(w.title) + '">' + titleWords(w.title) + "</h3>" +
            '<p class="work-kind rv" style="--o:0.12;--s:0.2;--rx:-12px;--ry:8px">' + esc(w.kind || "") + " · " + esc(w.role || "") + "</p>" +
            "</div>" +
            '<div class="work-side rv" style="--o:0.14;--s:0.2;--rx:18px;--ry:0px"><span class="work-year">' + esc(w.year) + "</span>" + link + "</div></div>" +
            (w.outcome ? '<p class="work-outcome rv" style="--o:0.10;--s:0.18;--rx:-18px;--ry:14px">' + outcomeItems(w.outcome) + "</p>" : "") +
            (w.lede ? '<p class="work-lede">' + wordCurtain(w.lede) + "</p>" : "") +
            (stats ? '<dl class="case-stats">' + stats + "</dl>" : "") +
            (w.next ? '<p class="case-next rv" style="--o:0.42;--s:0.2;--rx:-14px;--ry:14px"><span>Next</span> ' + esc(w.next) + "</p>" : "") +
            '<div class="work-foot"><ul class="work-tags">' + tags + "</ul></div>" +
            "</div>" +
            '<div class="slide-visual">' +
            slotHTML +
            coverHTML +
            '<div class="case-grid">' +
            (w.problem
              ? '<div class="case-block rv" style="--o:0.29;--s:0.22;--rx:0px;--ry:30px"><p class="case-k"><i>01</i><span>The problem</span></p><p>' + esc(w.problem) + "</p></div>"
              : "") +
            (w.hard
              ? '<div class="case-block rv" style="--o:0.33;--s:0.22;--rx:0px;--ry:30px"><p class="case-k"><i>02</i><span>The hard part</span></p><p>' + esc(w.hard) + "</p></div>"
              : "") +
            "</div>" +
            (did
              ? '<div class="case-block case-did"><p class="case-k rv" style="--o:0.44;--s:0.18;--rx:-14px;--ry:8px"><i>03</i><span>What I did</span></p><ul class="case-list">' + did + "</ul></div>"
              : "") +
            "</div>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    }

    if ($("stackIntro") && C.stack) $("stackIntro").textContent = C.stack.intro || "";

    if ($("stackStage") && C.stack) {
      var tools = C.stack.tools || [];
      var byMark = {};
      MARKS.forEach(function (m) {
        byMark[m.name] = m;
      });
      var tower = $("stackTower");
      var list = $("stackList");
      var nameEl = $("stackName");
      var roleEl = $("stackRole");
      var noteEl = $("stackNote");
      var stateEl = $("stackState");
      var idxEl = $("stackIdx");
      var totalEl = $("stackTotal");
      var stage = $("stackStage");
      var lines = $("stackLines");
      var wires = $("stackWires");
      var lineDot = lines ? lines.querySelector("circle") : null;
      var lineTimer = 0;
      var chosen = -1;
      var swapTimer = 0;

      function markOf(t) {
        var m = byMark[t.mark];
        if (!m) return "";
        return (
          '<span class="mark" style="--c:' + m.color + '">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' +
          m.path +
          '"/></svg></span>'
        );
      }

      function colorOf(t) {
        var m = byMark[t.mark];
        return m ? m.color : "#f2efe8";
      }

      /* One glass plate per tool, stacked on the Z axis. The tower is
         decorative: every name and role is also a real button below. */
      if (tower) {
        tower.innerHTML = tools
          .map(function (t, i) {
            return (
              '<span class="stack-plate" style="--i:' + i + ";--c:" + colorOf(t) + '">' +
              '<span class="stack-plate-face">' + markOf(t) + "</span></span>"
            );
          })
          .join("");
      }

      if (list) {
        list.innerHTML = tools
          .map(function (t, i) {
            return (
              '<li><button class="stack-row" type="button" data-i="' + i + '">' +
              '<span class="stack-row-mark">' + markOf(t) + "</span>" +
              '<span class="stack-row-name">' + esc(t.name) + "</span>" +
              '<span class="stack-row-role">' + esc(t.role) + "</span>" +
              "</button></li>"
            );
          })
          .join("");
      }

      if (wires) {
        wires.innerHTML = tools
          .map(function () {
            return '<path d=""></path>';
          })
          .join("");
      }

      if (totalEl) totalEl.textContent = String(tools.length).padStart(2, "0");

      /* The name is the preview: one word, set as large as its column
         allows. Long names step down instead of wrapping or clipping. */
      function fitName() {
        if (!nameEl) return;
        nameEl.style.fontSize = "";
        var avail = nameEl.parentNode ? nameEl.parentNode.clientWidth : 0;
        if (!avail) return;
        var need = nameEl.scrollWidth;
        if (need <= avail + 0.5) return;
        var base = parseFloat(getComputedStyle(nameEl).fontSize) || 64;
        nameEl.style.fontSize = Math.max(30, (base * avail) / need - 2).toFixed(1) + "px";
      }

      /* One wire per plate, from its right edge to its row, the way a
         board is wired. The lifted plate's wire brightens; the rest stay
         faint so the diagram reads without shouting. */
      function drawLines() {
        if (!lines || !wires || !lineDot) return;
        var paths = wires.children;
        var rows = list ? list.querySelectorAll(".stack-row") : [];
        if (
          reduce ||
          !stage ||
          !tower ||
          !rows.length ||
          getComputedStyle(lines).display === "none"
        ) {
          lines.classList.remove("is-on");
          return;
        }
        var sr = stage.getBoundingClientRect();
        var dotX = 0;
        var dotY = 0;
        var dotOn = false;
        for (var i = 0; i < paths.length; i += 1) {
          var plate = tower.children[i];
          var row = rows[i];
          if (!plate || !row) continue;
          var face = plate.querySelector(".stack-plate-face") || plate;
          var pr = face.getBoundingClientRect();
          var mr = row.querySelector(".stack-row-mark").getBoundingClientRect();
          var x0 = pr.right - sr.left - 5;
          var y0 = pr.top + pr.height / 2 - sr.top;
          var x1 = mr.left - sr.left - 14;
          var y1 = mr.top + mr.height / 2 - sr.top;
          if (x1 <= x0 + 6) {
            paths[i].setAttribute("d", "");
            continue;
          }
          var xm = x0 + Math.min(34, (x1 - x0) * 0.32);
          paths[i].setAttribute(
            "d",
            "M" + x0.toFixed(1) + " " + y0.toFixed(1) + "H" + xm.toFixed(1) +
              "L" + x1.toFixed(1) + " " + y1.toFixed(1)
          );
          var active = i === chosen;
          paths[i].classList.toggle("is-on", active);
          if (active) {
            dotX = x1;
            dotY = y1;
            dotOn = true;
          }
        }
        lineDot.setAttribute("cx", dotX.toFixed(1));
        lineDot.setAttribute("cy", dotY.toFixed(1));
        lineDot.style.opacity = dotOn ? "1" : "0";
        lines.classList.add("is-on");
      }

      function queueLines() {
        if (!lines) return;
        requestAnimationFrame(drawLines);
        if (lineTimer) clearTimeout(lineTimer);
        lineTimer = setTimeout(drawLines, 820);
      }

      function write(i) {
        var t = tools[i];
        if (!t) return;
        if (nameEl) nameEl.textContent = t.name;
        if (roleEl) roleEl.textContent = t.role;
        if (noteEl) noteEl.textContent = t.note || "";
        if (stateEl) {
          stateEl.textContent = t.state;
          stateEl.classList.toggle("is-use", t.state === "Use");
        }
        if (idxEl) idxEl.textContent = String(i + 1).padStart(2, "0");
        fitName();
      }

      function choose(i, immediate) {
        if (i === chosen || !tools[i]) return;
        chosen = i;
        if (tower) {
          Array.prototype.forEach.call(tower.children, function (p, k) {
            p.classList.toggle("is-on", k === i);
          });
        }
        if (list) {
          Array.prototype.forEach.call(list.querySelectorAll(".stack-row"), function (b, k) {
            b.classList.toggle("is-on", k === i);
            if (k === i) b.setAttribute("aria-current", "true");
            else b.removeAttribute("aria-current");
          });
        }
        /* The caption swaps behind a short dip, so a fast sweep across
           the list never reads as flicker. */
        if (immediate || reduce) {
          if (swapTimer) {
            clearTimeout(swapTimer);
            swapTimer = 0;
          }
          if (nameEl) nameEl.classList.remove("is-out");
          write(i);
          queueLines();
          return;
        }
        if (nameEl) nameEl.classList.add("is-out");
        if (swapTimer) clearTimeout(swapTimer);
        swapTimer = setTimeout(function () {
          swapTimer = 0;
          write(i);
          if (nameEl) nameEl.classList.remove("is-out");
          queueLines();
        }, 130);
      }

      choose(0, true);

      var resizeTimer = 0;
      window.addEventListener("resize", function () {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          resizeTimer = 0;
          fitName();
          drawLines();
        }, 160);
      });

      if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(function () {
          fitName();
          drawLines();
        });
      }

      if (list) {
        list.addEventListener("pointerover", function (e) {
          if (e.pointerType && e.pointerType !== "mouse") return;
          var b = e.target.closest(".stack-row");
          if (b) choose(Number(b.getAttribute("data-i")));
        });
        list.addEventListener("focusin", function (e) {
          var b = e.target.closest(".stack-row");
          if (b) choose(Number(b.getAttribute("data-i")));
        });
        list.addEventListener("click", function (e) {
          var b = e.target.closest(".stack-row");
          if (b) choose(Number(b.getAttribute("data-i")), true);
        });
        list.addEventListener("keydown", function (e) {
          if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
          var rows = list.querySelectorAll(".stack-row");
          if (!rows.length) return;
          var at = Array.prototype.indexOf.call(rows, document.activeElement);
          var next =
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? rows.length - 1
                : e.key === "ArrowDown"
                  ? Math.min(rows.length - 1, at + 1)
                  : Math.max(0, at - 1);
          e.preventDefault();
          rows[next].focus();
        });
      }
    }

    if ($("guestbookIntro") && C.guestbook) $("guestbookIntro").textContent = C.guestbook.intro || "";
    if ($("contactText") && C.contact) $("contactText").textContent = C.contact.text || "";
    if ($("contactCan") && C.contact) {
      $("contactCan").innerHTML = (C.contact.can || [])
        .map(function (t) {
          return "<li>" + esc(t) + "</li>";
        })
        .join("");
    }
    if ($("mailLink") && p.email) {
      $("mailLink").textContent = p.email;
      $("mailLink").href = "mailto:" + p.email;
    }
    if ($("copyMail") && p.email) $("copyMail").setAttribute("data-copy", p.email);

    if ($("contactLinks")) {
      $("contactLinks").innerHTML = (p.socials || [])
        .filter(function (s) {
          return s.label !== "Discord";
        })
        .map(function (s) {
          var inner =
            '<span class="label">' + esc(s.label) + "</span>" +
            '<span class="handle">' + esc(s.handle || "") + "</span>";
          if (s.copy) {
            return (
              '<li><button class="contact-row" type="button" data-copy="' + esc(s.handle) +
              '" title="Copy my ' + esc(s.label) + ' name">' + inner + "</button></li>"
            );
          }
          var ext = String(s.url).indexOf("http") === 0;
          return (
            '<li><a href="' + esc(s.url) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" +
            inner + "</a></li>"
          );
        })
        .join("");
    }

    if ($("footerYear")) $("footerYear").textContent = String(new Date().getFullYear());

    if (document.title && C.meta && C.meta.title) document.title = C.meta.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc && C.meta && C.meta.description) desc.setAttribute("content", C.meta.description);

    renderProvinces();
    discordSetup();
  }

  /* ---------- the seven provinces ---------- */

  function renderProvinces() {
    var box = $("provinceGrid");
    var list = (C.person && C.person.provinces) || [];
    if (!box || !list.length) return;

    box.innerHTML = list
      .map(function (p, i) {
        var n = String(i + 1).padStart(2, "0");
        var cities = (p.cities || [])
          .map(function (c) {
            return esc(c);
          })
          .join(" · ");
        return (
          '<li class="province" tabindex="0" data-province="' + i + '">' +
          '<span class="province-num">' + n +
          (p.districts ? " · " + p.districts + " districts" : "") +
          "</span>" +
          '<h4 class="province-name">' + esc(p.name) + "</h4>" +
          '<p class="province-capital"><span>capital</span> ' + esc(p.capital) + "</p>" +
          '<p class="province-cities">' + cities + "</p>" +
          "</li>"
        );
      })
      .join("");

    function light(index) {
      document.dispatchEvent(
        new CustomEvent("globe:focus", { detail: index })
      );
    }

    Array.prototype.forEach.call(
      box.querySelectorAll("[data-province]"),
      function (el) {
        var index = Number(el.getAttribute("data-province"));
        el.addEventListener("mouseenter", function () {
          light(index);
        });
        el.addEventListener("focus", function () {
          light(index);
        });
        el.addEventListener("mouseleave", function () {
          light(-1);
        });
        el.addEventListener("blur", function () {
          light(-1);
        });
      }
    );
  }

  /* ---------- discord presence ---------- */

  var discordTick = null;

  function discordSetup() {
    var card = $("discordCard");
    if (!card) return;

    var d = (C.person && C.person.discord) || {};
    var handle = d.handle || "";
    var id = String(d.id || "").replace(/[^0-9]/g, "");
    var display = $("discordDisplay");
    var mono = $("discordMono");
    var face = $("discordAvatarImg");
    var handleBtn = $("discordHandle");
    var activity = $("discordActivity");
    var statusText = $("discordStatusText");
    var open = $("discordProfileLink");
    var liveBox = $("discordLive");

    if (mono && d.initials) mono.textContent = d.initials;
    if (display && d.display) display.textContent = d.display;
    if (statusText && d.note) statusText.textContent = d.note;
    if (handleBtn) {
      var label = handleBtn.querySelector(".dc-handle-name");
      if (label) label.textContent = "@" + handle;
      handleBtn.setAttribute("data-copy", handle);
    }
    if (open && id) {
      open.href = "https://discord.com/users/" + id;
      open.hidden = false;
    }
    if (face && d.avatar) {
      face.src = d.avatar;
      face.hidden = false;
      if (mono) mono.hidden = true;
    }

    if (!id || !window.fetch) return;

    var live = false;

    var KINDS = { 0: "Playing", 1: "Streaming", 2: "Listening to", 3: "Watching", 5: "Competing in" };

    function faceUrl(user) {
      if (!user || !user.id || !user.avatar) return "";
      var ext = user.avatar.indexOf("a_") === 0 ? "gif" : "png";
      return (
        "https://cdn.discordapp.com/avatars/" +
        encodeURIComponent(user.id) +
        "/" +
        encodeURIComponent(user.avatar) +
        "." +
        ext +
        "?size=128"
      );
    }

    function initialsOf(name) {
      var parts = String(name || "")
        .replace(/[^A-Za-z0-9 ]/g, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      if (!parts.length) return "";
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    }

    function safeUrl(raw) {
      if (!raw) return "";
      var s = String(raw).trim();
      if (/^https?:\/\//i.test(s)) return s.replace(/^http:\/\//i, "https://");
      return "";
    }

    function safeHref(raw) {
      var s = String(raw || "").trim();
      return /^https?:\/\//i.test(s) ? s : "";
    }

    /* Lanyard assets arrive as cdn ids, spotify image ids, external
       media-proxy paths (mp:external/<hash>/https/...) or plain URLs. */
    function assetUrl(act, key) {
      var assets = act && act.assets;
      if (!assets) return "";
      var raw = assets[key];
      if (!raw) return "";
      var s = String(raw).trim();
      if (/^mp:external\//i.test(s)) {
        var m = s.match(/^mp:external\/[^/]+\/(https?)\/(.+)$/i);
        return m ? "https://" + m[2] : "";
      }
      if (/^spotify:/i.test(s)) {
        var sid = s.slice(s.indexOf(":") + 1).replace(/[^A-Za-z0-9_-]/g, "");
        return sid ? "https://i.scdn.co/image/" + sid : "";
      }
      if (/^https?:\/\//i.test(s)) return s.replace(/^http:\/\//i, "https://");
      if (/^\d+$/.test(s) && act.application_id) {
        return (
          "https://cdn.discordapp.com/app-assets/" +
          encodeURIComponent(String(act.application_id)) +
          "/" +
          s +
          ".png"
        );
      }
      return "";
    }

    function normMs(v) {
      var n = Number(v);
      if (!isFinite(n) || n <= 0) return 0;
      return n < 1e11 ? n * 1000 : n;
    }

    function clockMs(ms) {
      if (!isFinite(ms) || ms < 0) ms = 0;
      var total = Math.floor(ms / 1000);
      var h = Math.floor(total / 3600);
      var m = Math.floor((total % 3600) / 60);
      var s = total % 60;
      return (h > 0 ? h + ":" + (m < 10 ? "0" : "") + m : String(m)) + ":" + (s < 10 ? "0" : "") + s;
    }

    function customHtml(act) {
      if (!act) return "";
      var state = act.state ? String(act.state) : "";
      var emoji = act.emoji || {};
      var emojiHtml = "";
      if (emoji.id) {
        var eid = String(emoji.id).replace(/[^0-9]/g, "");
        if (eid) {
          emojiHtml =
            '<img class="dc-custom-emoji" src="https://cdn.discordapp.com/emojis/' +
            eid +
            (emoji.animated ? ".gif" : ".png") +
            '?size=32" alt="" loading="lazy" decoding="async" />';
        }
      } else if (emoji.name) {
        emojiHtml = '<span class="dc-custom-emoji" aria-hidden="true">' + esc(emoji.name) + "</span>";
      }
      if (!state && !emojiHtml) return "";
      return (
        '<p class="dc-custom">' +
        emojiHtml +
        (state ? '<span class="dc-custom-text">' + esc(state) + "</span>" : "") +
        "</p>"
      );
    }

    function spotifyHtml(sp) {
      if (!sp || !sp.song) return "";
      var art = safeUrl(sp.album_art_url);
      var start = normMs(sp.timestamps && sp.timestamps.start);
      var end = normMs(sp.timestamps && sp.timestamps.end);
      if (start && end && end <= start) end = 0;
      var trackId = sp.track_id ? String(sp.track_id).replace(/[^A-Za-z0-9]/g, "") : "";
      var trackUrl = trackId ? "https://open.spotify.com/track/" + encodeURIComponent(trackId) : "";
      var title = trackUrl
        ? '<a class="dc-act-link" href="' + esc(trackUrl) + '" target="_blank" rel="noopener noreferrer">' +
          esc(sp.song) + " ↗</a>"
        : esc(sp.song);
      var now = Date.now();
      var prog = "";
      var timer = "";
      if (start && end) {
        var frac = Math.max(0, Math.min(1, (now - start) / (end - start)));
        prog =
          '<span class="dc-bar" aria-hidden="true"><i data-dc-bar="' +
          start + ":" + end + '" style="transform:scaleX(' + frac.toFixed(3) + ')"></i></span>';
        timer =
          '<span class="dc-timer dc-timer-sp">' +
          '<b data-dc-sp-elapsed="' + start + ":" + end + '">' + clockMs(now - start) + "</b>" +
          '<span class="dc-timer-sep">/</span>' +
          '<span class="dc-timer-total">' + clockMs(end - start) + "</span></span>";
      } else if (start) {
        timer =
          '<span class="dc-timer"><span class="dc-timer-bit"><b data-dc-start="' +
          start + '">' + clockMs(now - start) + "</b></span></span>";
      }
      var artEl = art
        ? '<a class="dc-art" href="' + esc(trackUrl || "https://open.spotify.com/") +
          '" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true">' +
          '<img class="dc-art-img" src="' + esc(art) +
          '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" /></a>'
        : '<span class="dc-art dc-art-ph" aria-hidden="true">♪</span>';
      return (
        '<article class="dc-act dc-spotify">' +
        artEl +
        '<div class="dc-act-body">' +
        '<span class="dc-kicker"><span class="dc-sp-kicker"><i class="dc-sp-dot" aria-hidden="true"></i>Spotify</span></span>' +
        '<span class="dc-act-name">' + title + "</span>" +
        (sp.artist ? '<span class="dc-line">' + esc(sp.artist) + "</span>" : "") +
        (sp.album ? '<span class="dc-line dc-line-soft">' + esc(sp.album) + "</span>" : "") +
        prog +
        timer +
        "</div></article>"
      );
    }

    function activityHtml(a) {
      var t = Number(a.type);
      var kind = KINDS[t] || "Activity";
      var name = String(a.name || "").trim() || "Activity";
      var href = safeHref(a.url);
      var large = assetUrl(a, "large_image");
      var small = assetUrl(a, "small_image");
      var details = a.details ? String(a.details) : "";
      var state = a.state ? String(a.state) : "";
      var largeText = a.assets && a.assets.large_text ? String(a.assets.large_text) : "";
      var smallText = a.assets && a.assets.small_text ? String(a.assets.small_text) : "";
      var start = a.timestamps ? normMs(a.timestamps.start) : 0;
      var end = a.timestamps ? normMs(a.timestamps.end) : 0;
      if (start && end && end <= start) end = 0;

      var art = large
        ? '<span class="dc-art">' +
          '<img class="dc-art-img" src="' + esc(large) +
          '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" />' +
          (small
            ? '<img class="dc-art-badge" src="' + esc(small) +
              '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" />'
            : "") +
          "</span>"
        : '<span class="dc-art dc-art-ph" aria-hidden="true">' + esc(name.slice(0, 1).toUpperCase()) + "</span>";

      var nameHtml = href
        ? '<a class="dc-act-link" href="' + esc(href) +
          '" target="_blank" rel="noopener noreferrer">' + esc(name) + " ↗</a>"
        : esc(name);

      var sub = "";
      if (details) sub += '<span class="dc-line">' + esc(details) + "</span>";
      if (state) sub += '<span class="dc-line">' + esc(state) + "</span>";
      var extra = [largeText, smallText].filter(Boolean).join(" · ");
      if (extra && extra !== details && extra !== state && extra !== name) {
        sub += '<span class="dc-line dc-line-soft">' + esc(extra) + "</span>";
      }

      var plat = a.platform ? String(a.platform).toLowerCase().replace(/[^a-z]/g, "") : "";
      var platTag = plat ? '<span class="dc-act-where">' + esc(plat) + "</span>" : "";

      var timer = "";
      var prog = "";
      if (start || end) {
        var now = Date.now();
        timer = '<span class="dc-timer">';
        if (start) {
          timer +=
            '<span class="dc-timer-bit"><i>for</i> <b data-dc-start="' + start + '">' +
            clockMs(now - start) + "</b></span>";
        }
        if (end) {
          timer +=
            '<span class="dc-timer-bit"><i>left</i> <b data-dc-end="' + end + '">' +
            clockMs(end - now) + "</b></span>";
        }
        timer += "</span>";
      }
      if (start && end) {
        var frac = Math.max(0, Math.min(1, (Date.now() - start) / (end - start)));
        prog =
          '<span class="dc-bar" aria-hidden="true"><i data-dc-bar="' +
          start + ":" + end + '" style="transform:scaleX(' + frac.toFixed(3) + ')"></i></span>';
      }

      return (
        '<article class="dc-act">' +
        art +
        '<div class="dc-act-body">' +
        '<span class="dc-kicker"><span>' + esc(kind) + "</span>" + platTag + "</span>" +
        '<span class="dc-act-name">' + nameHtml + "</span>" +
        sub +
        timer +
        prog +
        "</div></article>"
      );
    }

    function tickLive() {
      if (!live || !liveBox || liveBox.hidden) return;
      var now = Date.now();
      var list = liveBox.querySelectorAll("[data-dc-start]");
      var i, node, txt;
      for (i = 0; i < list.length; i += 1) {
        node = list[i];
        txt = clockMs(now - Number(node.getAttribute("data-dc-start")));
        if (node.textContent !== txt) node.textContent = txt;
      }
      list = liveBox.querySelectorAll("[data-dc-end]");
      for (i = 0; i < list.length; i += 1) {
        node = list[i];
        txt = clockMs(Number(node.getAttribute("data-dc-end")) - now);
        if (node.textContent !== txt) node.textContent = txt;
      }
      list = liveBox.querySelectorAll("[data-dc-sp-elapsed]");
      for (i = 0; i < list.length; i += 1) {
        node = list[i];
        var bits = node.getAttribute("data-dc-sp-elapsed").split(":");
        var s0 = Number(bits[0]);
        var e0 = Number(bits[1]);
        txt = clockMs(Math.max(0, Math.min(e0 - s0, now - s0)));
        if (node.textContent !== txt) node.textContent = txt;
      }
      list = liveBox.querySelectorAll("[data-dc-bar]");
      for (i = 0; i < list.length; i += 1) {
        node = list[i];
        var barBits = node.getAttribute("data-dc-bar").split(":");
        var bs = Number(barBits[0]);
        var be = Number(barBits[1]);
        if (!isFinite(bs) || !isFinite(be) || be <= bs) continue;
        var frac = Math.max(0, Math.min(1, (now - bs) / (be - bs)));
        node.style.transform = "scaleX(" + frac.toFixed(3) + ")";
      }
    }

    discordTick = tickLive;

    function paint(p) {
      live = true;
      var user = p.discord_user || {};
      var state = p.discord_status || "offline";
      var where = p.active_on_discord_desktop
        ? "desktop"
        : p.active_on_discord_mobile
        ? "mobile"
        : p.active_on_discord_web
        ? "web"
        : "";

      card.setAttribute("data-state", "live");
      card.setAttribute("data-status", state);

      var shownName = user.global_name || user.username || (display ? display.textContent : "");
      if (display && shownName) display.textContent = shownName;

      var src = faceUrl(user) || safeUrl(d.avatar);
      if (src && face) {
        if (face.getAttribute("src") !== src) face.src = src;
        face.hidden = false;
        if (mono) mono.hidden = true;
      } else {
        if (face) face.hidden = true;
        if (mono) {
          mono.hidden = false;
          mono.textContent = initialsOf(shownName) || d.initials || "IH";
        }
      }

      var acts = Array.isArray(p.activities) ? p.activities : [];
      var customAct = null;
      var rich = [];
      var hasSpotify = !!(p.spotify && p.spotify.song);
      acts.forEach(function (a) {
        if (!a || typeof a !== "object") return;
        var t = Number(a.type);
        if (t === 4) {
          if (!customAct && (a.state || a.emoji)) customAct = a;
          return;
        }
        if (t === 2 && hasSpotify && /^spotify$/i.test(String(a.name || "").trim())) return;
        if (KINDS[t] == null && !a.name) return;
        rich.push(a);
      });

      var statusLabel =
        state === "online"
          ? "Online now"
          : state === "idle"
          ? "Idle"
          : state === "dnd"
          ? "Do not disturb"
          : "Offline";

      var line = statusLabel;
      if (hasSpotify) {
        line = "Listening to " + p.spotify.song + (p.spotify.artist ? " — " + p.spotify.artist : "");
      } else if (rich.length) {
        var a0 = rich[0];
        var k0 = KINDS[Number(a0.type)] || "";
        line = (k0 ? k0 + " " : "") + (a0.name || statusLabel);
        if (a0.details) line += " — " + a0.details;
        else if (a0.state) line += " — " + a0.state;
      }
      if (activity) activity.textContent = line;

      if (liveBox) {
        var html = customHtml(customAct);
        if (hasSpotify) html += spotifyHtml(p.spotify);
        rich.forEach(function (a) {
          html += activityHtml(a);
        });
        if (html) {
          liveBox.innerHTML = html;
          liveBox.hidden = false;
        } else {
          liveBox.innerHTML = "";
          liveBox.hidden = true;
        }
      }

      if (statusText) {
        statusText.textContent = (d.note ? d.note : "Kathmandu time") + (where ? " · " + where : "");
      }

      tickLive();
    }

    function quiet() {
      if (live) return;
      card.setAttribute("data-state", "static");
      card.setAttribute("data-status", "unknown");
      if (activity) activity.textContent = "Say hi on Discord.";
      if (statusText && d.note) statusText.textContent = d.note;
      if (liveBox) {
        liveBox.innerHTML = "";
        liveBox.hidden = true;
      }
    }

    var url = "https://api.lanyard.rest/v1/users/" + encodeURIComponent(id);
    var inFlight = false;

    function pull() {
      if (inFlight || !window.fetch) return;
      inFlight = true;
      fetch(url, { cache: "no-store" })
        .then(function (r) {
          return r.json().catch(function () {
            return null;
          });
        })
        .then(function (j) {
          if (!j || !j.success || !j.data) throw new Error("no presence");
          paint(j.data);
        })
        .catch(function () {
          quiet();
        })
        .then(function () {
          inFlight = false;
        });
    }

    pull();
    window.setInterval(function () {
      if (!document.hidden) pull();
    }, 30000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) pull();
    });
    window.addEventListener("online", pull);
  }

  /* ---------- clocks ---------- */

  var tz = (C.person && C.person.timeZone) || "Asia/Kathmandu";

  function parts(date) {
    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
    var out = {};
    fmt.formatToParts(date).forEach(function (p) {
      out[p.type] = p.value;
    });
    return out;
  }

  function tick() {
    var now = new Date();
    var t = parts(now);
    var hh = t.hour === "24" ? "00" : t.hour;

    if ($("heroTimeClock")) $("heroTimeClock").textContent = hh + ":" + t.minute + ":" + t.second;
    if ($("bigClock")) $("bigClock").firstChild.nodeValue = hh + ":" + t.minute;
    if ($("bigClockSec")) $("bigClockSec").textContent = t.second;
    if ($("bigDate")) {
      $("bigDate").textContent = t.weekday + " " + t.day + " " + t.month + " " + t.year;
    }
    if ($("mapClock")) $("mapClock").textContent = hh + ":" + t.minute;
    if ($("dcClock")) $("dcClock").textContent = hh + ":" + t.minute;

    var dayPart = Math.round(((Number(hh) * 60 + Number(t.minute)) / 1440) * 1000) / 10;
    if ($("dayBar")) $("dayBar").style.width = dayPart + "%";
    if ($("dayBarNote")) {
      var mins = (Number(hh) * 60 + Number(t.minute));
      var left = 1440 - mins;
      $("dayBarNote").textContent =
        Math.floor(mins / 60) + "h " + (mins % 60) + "m into the day · " +
        Math.floor(left / 60) + "h " + (left % 60) + "m left";
    }
    if (discordTick) discordTick();
  }

  /* ---------- nav, progress, header ---------- */

  function navSetup() {
    var links = Array.prototype.slice.call(document.querySelectorAll(".bar-nav a"));
    if (!links.length) return;

    var byId = {};
    links.forEach(function (a) {
      var href = a.getAttribute("href") || "";
      if (href.charAt(0) === "#") byId[href.slice(1)] = a;
    });

    /* Every top-level block that can hold the reading line. Blocks with
       no matching link (hero, hire, contact, footer) clear the mark. */
    var blocks = Array.prototype.slice.call(
      document.querySelectorAll("main > .hero, main > .section, main > .hire, body > footer")
    );
    if (!blocks.length) return;

    var activeLink = null;

    function setActive(link) {
      if (link === activeLink) return;
      activeLink = link;
      links.forEach(function (a) {
        var on = a === link;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    }

    function draw() {
      var mid = (window.innerHeight || document.documentElement.clientHeight || 0) * 0.45;
      var hit = null;
      for (var i = 0; i < blocks.length; i++) {
        var r = blocks[i].getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) {
          hit = byId[blocks[i].id] || null;
          break;
        }
      }
      setActive(hit);
    }

    var queued = false;
    function queue() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        draw();
      });
    }

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("hashchange", queue);
    window.addEventListener("load", queue);
    draw();
  }

  function scrollSetup() {
    var bar = $("progressBar");
    var header = document.querySelector(".bar");
    var queued = false;

    function draw() {
      queued = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var part = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar) bar.style.transform = "scaleX(" + part + ")";
      if (header) header.classList.toggle("is-stuck", window.scrollY > 24);
    }

    window.addEventListener(
      "scroll",
      function () {
        if (queued) return;
        queued = true;
        requestAnimationFrame(draw);
      },
      { passive: true }
    );
    window.addEventListener("resize", draw);
    draw();
  }

  /* ---------- reveal ---------- */

  /* An element has arrived once enough of it sits inside the viewport.
     Small rows count as landed when fully shown; tall blocks only need
     a slice, capped so a long grid never waits on its whole height. */
  function enoughVisible(r, vh) {
    if (r.height <= 0 || r.width <= 0) return false;
    var shown = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    if (shown <= 0) return false;
    var need = Math.min(r.height, Math.min(Math.max(r.height * 0.12, 24), 96));
    return shown >= need;
  }

  function revealSetup() {
    var els = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    function reveal(el) {
      var siblings = el.parentElement
        ? Array.prototype.slice.call(el.parentElement.children).indexOf(el)
        : 0;
      el.style.transitionDelay = Math.min(Math.max(siblings, 0), 5) * 70 + "ms";
      el.classList.add("is-in");
    }

    if (reduce || !window.viewportWatch) {
      els.forEach(function (el) {
        el.style.transitionDelay = "";
        el.classList.add("is-in");
      });
      return;
    }

    els.forEach(function (el) {
      window.viewportWatch(
        el,
        function (r, vh) {
          return enoughVisible(r, vh);
        },
        function () {
          reveal(el);
        },
        { once: true }
      );
    });
  }

  /* ---------- cursor and magnetic pull ---------- */

  function pointerSetup() {
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine || reduce) return;

    var dot = $("cursor");
    var tx = window.innerWidth / 2;
    var ty = window.innerHeight / 2;
    var cx = tx;
    var cy = ty;

    if (dot) {
      var raf = 0;
      var lastX = null;
      var lastY = null;
      var lastScroll = -1e9;
      var idleTimer = 0;
      var travel = 0;
      var shown = false;

      function loop() {
        cx += (tx - cx) * 0.18;
        cy += (ty - cy) * 0.18;
        dot.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.15 ? requestAnimationFrame(loop) : 0;
      }

      function clearIdle() {
        if (idleTimer) {
          clearTimeout(idleTimer);
          idleTimer = 0;
        }
      }

      function hide() {
        clearIdle();
        document.documentElement.classList.remove("has-custom-cursor");
        dot.classList.remove("is-on", "is-hot");
        shown = false;
        travel = 0;
      }

      function park() {
        lastScroll = performance.now();
        hide();
      }

      document.addEventListener("pointermove", function (e) {
        var now = performance.now();
        var hadLast = lastX !== null;
        var dx = hadLast ? Math.abs(e.clientX - lastX) : 0;
        var dy = hadLast ? Math.abs(e.clientY - lastY) : 0;
        lastX = e.clientX;
        lastY = e.clientY;
        tx = e.clientX;
        ty = e.clientY;

        /* Browsers re-fire pointermove as content slides under a parked
           pointer and touchpads drift during a two-finger scroll. Ignore
           that noise and require real travel after a scroll before the
           ring comes back. */
        if (now - lastScroll < 450) return;
        if (!shown) {
          if (hadLast) travel += dx + dy;
          if (hadLast && (dx + dy < 1.5 || travel < 16)) return;
          cx = tx;
          cy = ty;
          dot.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
        } else if (hadLast && dx + dy < 1.5) {
          return;
        }

        /* Hide the system arrow only while the custom ring is actually
           tracking a deliberate move. It fades out again when the
           pointer rests so it never sits over content on its own. */
        document.documentElement.classList.add("has-custom-cursor");
        dot.classList.add("is-on");
        shown = true;
        var hot = e.target && e.target.closest ? e.target.closest("a, button, input, textarea, .work-row") : null;
        dot.classList.toggle("is-hot", !!hot);
        clearIdle();
        idleTimer = setTimeout(hide, 1200);
        if (!raf) raf = requestAnimationFrame(loop);
      });
      document.addEventListener("pointerleave", hide);
      /* Any scroll input parks the ring and hands the system pointer back. */
      window.addEventListener("scroll", park, { passive: true });
      window.addEventListener("wheel", park, { passive: true });
      document.addEventListener("touchmove", park, { passive: true });
      window.addEventListener("blur", hide);

      loop();
    }

    var magnets = document.querySelectorAll(".btn, .hero-links a, .hero-links button, .bar-cta");
    Array.prototype.forEach.call(magnets, function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var mx = ((e.clientX - r.left) / r.width - 0.5) * 8;
        var my = ((e.clientY - r.top) / r.height - 0.5) * 6;
        el.style.transform = "translate(" + mx.toFixed(1) + "px," + my.toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transform = "";
      });
    });
  }

  /* ---------- copy a handle or the mail ---------- */

  function copySetup() {
    function legacy(text, done) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(ta);
      done(ok);
    }

    function copyText(text, done) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            done(true);
          },
          function () {
            legacy(text, done);
          }
        );
        return;
      }
      legacy(text, done);
    }

    function mark(el, ok, text) {
      var statusId = el.getAttribute("data-copy-target");
      var status = statusId ? $(statusId) : $("copyStatus");
      var toast = el.getAttribute("data-copy-toast");

      if (!ok) {
        if (status) status.textContent = "Copy failed. Select the text by hand.";
        return;
      }
      if (status) status.textContent = toast || "Copied — " + text + ".";

      var target = el.querySelector(".handle") || el.querySelector("span") || el;
      var original = target.textContent;
      target.textContent = "Copied";
      el.classList.add("is-copied");
      setTimeout(function () {
        target.textContent = original;
        el.classList.remove("is-copied");
      }, 1600);
    }

    document.addEventListener("click", function (e) {
      var el = e.target.closest("[data-copy]");
      if (!el) return;
      var text = el.getAttribute("data-copy") || "";
      if (!text) return;
      copyText(text, function (ok) {
        mark(el, ok, text);
      });
    });
  }

  /* ---------- sections: content rides in as it is read ---------- */

  /* ---------- receipts: the numbers this page can prove about itself ---------- */

  function bytesLabel(bytes) {
    if (!bytes || !isFinite(bytes)) return "—";
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function receiptsSetup() {
    var box = $("receipts");
    if (!box || !window.performance || !performance.getEntriesByType) return;

    var nav = performance.getEntriesByType("navigation")[0];
    var all = performance.getEntriesByType("resource");
    var kept = all.filter(function (r) {
      return r.name.indexOf(".mp3") === -1;
    });

    var bytes = nav ? nav.transferSize || 0 : 0;
    kept.forEach(function (r) {
      bytes += r.transferSize || 0;
    });
    if (!bytes) return; /* cached or blocked: leave the written fallback */

    var lcp = 0;
    try {
      var po = new PerformanceObserver(function (list) {
        var entries = list.getEntries();
        var last = entries[entries.length - 1];
        if (!last) return;
        lcp = last.startTime;
        var node = box.querySelector("[data-receipt='lcp'] b");
        if (node) node.textContent = (lcp / 1000).toFixed(1) + " s";
      });
      po.observe({ type: "largest-contentful-paint", buffered: true });
    } catch (err) {}

    var cards = box.querySelectorAll(".receipt");
    if (cards[0]) {
      cards[0].querySelector("b").textContent = bytesLabel(bytes);
      cards[0].querySelector("span").textContent = "this page, as loaded";
      cards[0].setAttribute("data-receipt", "bytes");
    }
    if (cards[1]) {
      cards[1].querySelector("b").textContent = String(kept.length + 1);
      cards[1].querySelector("span").textContent = "requests, song excluded";
      cards[1].setAttribute("data-receipt", "requests");
    }
    if (cards[2]) {
      cards[2].querySelector("b").textContent = "0";
      cards[2].querySelector("span").textContent = "runtime dependencies";
      cards[2].setAttribute("data-receipt", "deps");
    }
    if (cards[3]) {
      cards[3].querySelector("b").textContent = "—";
      cards[3].querySelector("span").textContent = "largest paint";
      cards[3].setAttribute("data-receipt", "lcp");
    }
  }

  function ledgerSetup() {
    var body = $("ledgerBody");
    if (!body || !window.performance || !performance.getEntriesByType) return;

    var rows = performance.getEntriesByType("resource").map(function (r) {
      var name = r.name.split("/").pop().split("?")[0] || r.name;
      var kind = "asset";
      if (/\.css$/.test(name)) kind = "stylesheet";
      else if (/\.js$/.test(name)) kind = "script";
      else if (/\.woff2$/.test(name)) kind = "font";
      else if (/\.mp3$/.test(name)) kind = "audio";
      else if (/\.png$|\.svg$/.test(name)) kind = "image";
      return { name: name, kind: kind, bytes: r.transferSize || 0 };
    });

    var nav = performance.getEntriesByType("navigation")[0];
    if (nav) rows.unshift({ name: "index.html", kind: "document", bytes: nav.transferSize || 0 });

    rows.sort(function (a, b) {
      return b.bytes - a.bytes;
    });

    body.innerHTML = rows
      .slice(0, 12)
      .map(function (r) {
        return (
          "<tr><td>" + esc(r.name) + "</td><td>" + esc(r.kind) +
          "</td><td>" + bytesLabel(r.bytes) + "</td></tr>"
        );
      })
      .join("");

    var note = $("ledgerNote");
    if (note) {
      note.textContent =
        "Read from this browser on " +
        new Date().toISOString().slice(0, 10) +
        ". Reload and it rewrites itself; nothing here is typed by hand.";
    }
  }

  /* ---------- hero showreel: the work itself behind the name ---------- */

  function reelSetup() {
    var reel = $("heroReel");
    if (!reel) return;
    var slides = Array.prototype.slice.call(reel.querySelectorAll("img"));
    if (slides.length < 2) return;

    var tag = $("heroReelTag");
    var current = 0;

    if (reduce) {
      slides.forEach(function (img, i) {
        img.classList.toggle("is-on", i === 0);
      });
      if (tag) tag.textContent = slides[0].alt;
      return;
    }

    function show(index) {
      if (index === current) return;
      slides[current].classList.remove("is-on");
      current = index;
      slides[current].classList.add("is-on");
      if (tag) {
        tag.style.opacity = "0";
        window.setTimeout(function () {
          tag.textContent = slides[current].alt;
          tag.style.opacity = "1";
        }, 260);
      }
    }

    window.setInterval(function () {
      if (document.hidden) return;
      show((current + 1) % slides.length);
    }, 4200);
  }

  function sceneSetup() {
    /* These blocks are static in the page. Marking them here keeps the
       reveal list in one place instead of sprinkling classes through
       the HTML for every paragraph and row. */
    var groups = [
      ".section-head",
      ".about-text > *",
      ".facts > div",
      ".now-grid > .clock-card",
      ".now-list > div",
      ".hire-copy",
      ".hire-roles > li",
      ".map-grid > *",
      ".province-head",
      ".province-grid > li",
      ".guest-grid > *",
      ".contact-grid > *",
      ".footer-inner > *"
    ];

    groups.forEach(function (selector) {
      var nodes = document.querySelectorAll(selector);
      Array.prototype.forEach.call(nodes, function (el) {
        el.classList.add("reveal");
      });
    });
  }

  /* ---------- pages: the section in view gets marked ---------- */

  function landingTop(target) {
    var bar = document.querySelector(".bar");
    var barH = (bar && bar.offsetHeight) || 60;
    if (target.id === "work" && target.classList.contains("is-work-deck")) return target.offsetTop;
    return Math.max(0, target.offsetTop - barH - 12);
  }

  function focusTarget(target) {
    if (!target) return;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    try {
      target.focus({ preventScroll: true });
    } catch (err) {
      target.focus();
    }
  }

  function morphNavigate(target) {
    if (!target) return;
    var current = document.querySelector(".hero.is-active, .section.is-active");
    var oldHead = current && current.querySelector(".hero-name, .section-title");
    var newHead = target.querySelector(".hero-name, .section-title");
    var id = target.id;
    var top = landingTop(target);

    function updateHash() {
      if (id && history.pushState) history.pushState(null, "", "#" + id);
    }

    function jump(behavior) {
      if (behavior === "smooth") {
        window.scrollTo({ top: top, behavior: "smooth" });
        return;
      }
      var html = document.documentElement;
      var prev = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      /* Force the style to resolve before the scroll, or the restored
         smooth rule can still catch this jump. */
      void html.offsetHeight;
      window.scrollTo(0, top);
      html.style.scrollBehavior = prev;
    }

    /* The deck cuts to the next slide; its own content animation is the
       transition. The cross-document morph is for the plain page. */
    var deck = document.documentElement.classList.contains("is-deck");

    if (
      deck ||
      reduce ||
      window.__LEAN__ === true ||
      !document.startViewTransition ||
      !oldHead ||
      !newHead ||
      oldHead === newHead
    ) {
      /* Deck jumps glide instead of cutting: the reader keeps their
         place in the page and arrives with the section intact. */
      jump(reduce ? "auto" : "smooth");
      updateHash();
      focusTarget(target);
      return;
    }

    oldHead.style.viewTransitionName = "section-morph";
    var transition = null;
    var committed = false;
    try {
      transition = document.startViewTransition(function () {
        committed = true;
        oldHead.style.viewTransitionName = "";
        jump("auto");
        newHead.style.viewTransitionName = "section-morph";
        focusTarget(target);
      });
    } catch (err) {
      oldHead.style.viewTransitionName = "";
      newHead.style.viewTransitionName = "";
      jump("smooth");
      updateHash();
      focusTarget(target);
      return;
    }

    /* Some environments never run the transition callback (hidden tab,
       frozen renderer). The section must still open. */
    window.setTimeout(function () {
      if (committed) return;
      oldHead.style.viewTransitionName = "";
      newHead.style.viewTransitionName = "";
      jump("auto");
      focusTarget(target);
    }, 420);

    updateHash();
    if (transition && transition.finished) {
      transition.finished.then(
        function () {
          oldHead.style.viewTransitionName = "";
          newHead.style.viewTransitionName = "";
        },
        function () {
          oldHead.style.viewTransitionName = "";
          newHead.style.viewTransitionName = "";
        }
      );
    }
  }

  function pagesSetup() {
    var host = $("pageDots");
    var pages = Array.prototype.slice.call(document.querySelectorAll(".hero, .section"));
    if (!pages.length) return;

    var names = {
      top: "Start",
      about: "About",
      now: "Now",
      work: "Work",
      stack: "Skills",
      map: "Map",
      guestbook: "Guestbook",
      contact: "Contact"
    };

    if (host) {
      host.innerHTML = pages
        .map(function (el, i) {
          return (
            '<button type="button" data-target="' + esc(el.id) + '" aria-label="Go to ' +
            esc(names[el.id] || el.id) + '"><i></i></button>'
          );
        })
        .join("");

      host.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-target]");
        if (!btn) return;
        var target = document.getElementById(btn.getAttribute("data-target"));
        if (target) morphNavigate(target);
      });
    }

    function mark(el) {
      pages.forEach(function (p) {
        p.classList.toggle("is-active", p === el);
      });
      if (!host) return;
      Array.prototype.forEach.call(host.children, function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-target") === el.id);
      });
    }

    if (!window.viewportWatch) {
      mark(pages[0]);
      return;
    }

    pages.forEach(function (p) {
      window.viewportWatch(
        p,
        function (r, vh) {
          return r.top <= vh * 0.58 && r.bottom >= vh * 0.42;
        },
        function (inView) {
          if (inView) mark(p);
        }
      );
    });
    mark(pages[0]);
  }

  /* ---------- song and lyrics ---------- */

  function soundSetup() {
    var s = C.song;
    var audio = $("soundAudio");
    var panel = $("sound");
    var inner = $("soundPanel");
    if (!s || !audio || !panel) return;

    var dock = panel.querySelector(".sound-dock");
    var mini = $("soundMini");
    var parking = $("soundPark");

    var intro = s.intro || {};
    var introActive =
      !!intro.videoIds &&
      intro.videoIds.length > 0 &&
      document.documentElement.classList.contains("is-loading") &&
      !!$("loader");
    var introWaitMs = Math.max(0, Number(intro.waitMs) || 0);
    var refTotal = Math.max(1, Number(intro.excerpt) || 103);
    var refStartAt = Math.max(0, Number(intro.startAt) || 0);
    var refVideoIds = (intro.videoIds || []).slice();
    var mode = introActive ? "reflections" : "side";

    if (s.audio) audio.src = s.audio;
    if ($("soundLabel")) $("soundLabel").textContent = s.label || "Sound";
    if ($("loaderCue") && intro.title) {
      $("loaderCue").textContent = intro.title + (intro.artist ? " · " + intro.artist : "");
    }

    var play = $("soundPlay");
    var label = $("soundPlayLabel");
    var bar = $("soundBar");
    var time = $("soundTime");
    var tab = $("soundTab");
    var close = $("soundClose");
    var scrim = $("soundScrim");
    var speed = $("soundSpeed");
    var speedOut = $("soundSpeedOut");
    var reelEl = $("lyricReel");
    var colliding = false;
    var manual = false;

    var refPhase = introActive ? "armed" : "done";
    /* The reel and the clock run on the YouTube player's own playback
       time, eased between samples so the highlight never steps or
       drifts when the stream buffers. refClock is that eased cursor. */
    var refElapsed = 0;
    var refClock = { t: 0, at: 0, run: false, synced: false };
    var refYtState = -1;
    var refWaitStart = 0;
    var refStallTimer = 0;
    var refSwitchTimer = 0;
    var refGuardTimer = 0;
    var sideFrame = 0;
    var reelFrame = 0;
    var reelBuilt = false;
    var reelLines = [];
    var reelLineNow = -1;
    var reelRule = null;
    var reelStart = Math.max(0, Number(intro.reel && intro.reel.startAt) || 0);
    var yt = {
      player: null,
      ready: false,
      apiAsked: false,
      index: 0,
      token: 0,
      host: $("ytPlayer"),
      dead: false
    };
    var introPrimed = false;
    var introDone = false;
    var primeToken = 0;

    function fillTrack(which) {
      var m = which === "reflections" ? intro : s;
      if ($("soundTitle")) $("soundTitle").textContent = m.title || "";
      if ($("soundMiniTitle")) $("soundMiniTitle").textContent = m.title || "";
      if ($("soundCredit")) $("soundCredit").textContent = m.credit || "";
      if ($("soundNote")) $("soundNote").textContent = m.note || "";
      if ($("soundLyrics")) {
        $("soundLyrics").innerHTML = (m.lyrics || [])
          .map(function (stanza) {
            return (
              "<li>" +
              stanza
                .map(function (line) {
                  return "<span>" + esc(line) + "</span>";
                })
                .join("") +
              "</li>"
            );
          })
          .join("");
      }
      if (speed) {
        speed.disabled = which === "reflections";
        if (speed.parentElement) speed.parentElement.classList.toggle("is-locked", which === "reflections");
      }
      panel.setAttribute("data-track", which);
    }

    function setRefPhase(next) {
      refPhase = next;
      panel.setAttribute("data-ref-phase", next);
    }

    function nowMs() {
      return window.performance && performance.now ? performance.now() : Date.now();
    }

    function clampRef(v) {
      return Math.max(0, Math.min(refTotal, v));
    }

    /* Seconds into the Reflections excerpt as reported by the player
       itself. Null until the player can answer; negative while a
       pre-roll or the seek is still settling before the chorus line. */
    function readYtElapsed() {
      if (!yt.player || !yt.ready) return null;
      try {
        var t = yt.player.getCurrentTime();
        if (typeof t !== "number" || !isFinite(t)) return null;
        return t - refStartAt;
      } catch (err) {
        return null;
      }
    }

    /* One sample per frame: extrapolate at real speed between player
       readings, and nudge the anchor toward each new reading instead of
       jumping, so the lyric cursor moves smoothly and still stays on
       the sung line. */
    function refSample() {
      var now = nowMs();
      var raw = readYtElapsed();
      if (raw == null) {
        if (!refClock.run) {
          refClock.t = clampRef(refElapsed);
          refClock.at = now;
          refClock.run = true;
        }
        return;
      }
      if (raw < -0.25) {
        /* Pre-roll or still parked before the chorus: hold at zero. */
        refClock.run = false;
        refClock.t = 0;
        refClock.at = now;
        refElapsed = 0;
        return;
      }
      var rawC = clampRef(raw);
      if (!refClock.run || !refClock.synced) {
        refClock.t = rawC;
        refClock.at = now;
        refClock.run = true;
        refClock.synced = true;
        refElapsed = rawC;
        return;
      }
      var pred = refClock.t + (now - refClock.at) / 1000;
      var err = rawC - pred;
      if (Math.abs(err) > 0.55) {
        refClock.t = rawC;
      } else {
        refClock.t = pred + err * 0.16;
      }
      refClock.at = now;
      refElapsed = refClock.t;
    }

    /* Stop the cursor where it is (pause or mid-play buffer). */
    function refHold() {
      var now = nowMs();
      if (refClock.run) {
        refElapsed = clampRef(refClock.t + (now - refClock.at) / 1000);
      } else {
        refElapsed = clampRef(refElapsed);
      }
      refClock.t = refElapsed;
      refClock.at = now;
      refClock.run = false;
      refClock.synced = false;
    }

    function refElapsedNow() {
      if (mode !== "reflections") return clampRef(refElapsed);
      if (refPhase === "playing" && refClock.run) {
        return clampRef(refClock.t + (nowMs() - refClock.at) / 1000);
      }
      return clampRef(refElapsed);
    }

    function isOpen() {
      return panel.classList.contains("is-open");
    }

    function focusables() {
      if (!inner) return [];
      return Array.prototype.slice
        .call(inner.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) {
          return el.offsetParent !== null;
        });
    }

    function syncPanel() {
      var open = isOpen();
      if (inner) {
        inner.inert = !open;
        inner.setAttribute("aria-hidden", open ? "false" : "true");
      }
      if (tab) {
        tab.setAttribute("aria-expanded", open ? "true" : "false");
        tab.setAttribute("aria-label", open ? "Collapse the player" : "Open lyrics and speed");
      }
      if (scrim) scrim.hidden = !open;
    }

    function clock(t) {
      if (!isFinite(t) || t < 0) return "0:00";
      var m = Math.floor(t / 60);
      var sec = Math.floor(t % 60);
      return m + ":" + (sec < 10 ? "0" : "") + sec;
    }

    function sync() {
      if (mode === "reflections") {
        var rt = refElapsedNow();
        var timeText = clock(rt) + " / " + clock(refTotal);
        if (time && time.textContent !== timeText) time.textContent = timeText;
        if (bar) bar.style.transform = "scaleX(" + Math.min(1, rt / refTotal).toFixed(4) + ")";
        return;
      }
      var total = audio.duration;
      if (time) {
        var sideText = isFinite(total)
          ? clock(audio.currentTime) + " / " + clock(total)
          : clock(audio.currentTime);
        if (time.textContent !== sideText) time.textContent = sideText;
      }
      if (bar && isFinite(total) && total > 0) {
        bar.style.transform = "scaleX(" + (audio.currentTime / total).toFixed(4) + ")";
      }
    }

    /* Smooth progress while Side Street plays: timeupdate alone only
       steps a few times a second, so the bar follows rAF instead. */
    function sideTick() {
      sideFrame = 0;
      if (mode !== "side") return;
      sync();
      if (!audio.paused && !audio.ended) sideFrame = requestAnimationFrame(sideTick);
    }

    function sideKick() {
      if (mode === "side" && !audio.paused && !sideFrame) sideFrame = requestAnimationFrame(sideTick);
    }

    function sideHalt() {
      if (sideFrame) {
        cancelAnimationFrame(sideFrame);
        sideFrame = 0;
      }
    }

    function setPlaying(on) {
      if (label) label.textContent = on ? "Pause" : "Play";
      if (play) {
        play.setAttribute("aria-pressed", on ? "true" : "false");
        play.classList.toggle("is-playing", on);
      }
      if (mini) mini.classList.toggle("is-playing", on);
    }

    function applyRate() {
      if (!speed) return;
      var v = Number(speed.value);
      if (!isFinite(v) || v <= 0) v = 1;
      audio.playbackRate = v;
      if (speedOut) speedOut.textContent = v.toFixed(2) + "\u00d7";
    }

    if (speed) {
      speed.addEventListener("input", applyRate);
      applyRate();
    }

    /* ---------- post-burst lyric reel (mid-right, per-word pop) ---------- */

    function buildReel() {
      if (!reelEl || reelBuilt) return;
      var spec = (intro.reel && intro.reel.lines) || [];
      if (!spec.length) return;
      reelBuilt = true;
      var html = [
        '<span class="lr-light" aria-hidden="true"><i></i></span>',
        '<span class="lr-rule" aria-hidden="true"><i></i></span>'
      ];
      spec.forEach(function (line, li) {
        var words = String(line.text || "").trim().split(/\s+/).filter(Boolean);
        if (!words.length) return;
        var parts = words.map(function (word, wi) {
          var chars = word.split("").map(function (ch, ci) {
            return '<span class="kc" style="--i:' + ci + '">' + esc(ch) + "</span>";
          }).join("");
          var hook = Number(line.hook) === wi;
          return (
            '<span class="kw' + (hook ? " kw-hook" : "") + '"' +
            (hook ? ' data-hook=""' : "") + ">" +
            '<span class="kw-size" aria-hidden="true">' + esc(word) + "</span>" +
            '<span class="kw-ink">' + chars + "</span></span>" +
            (wi < words.length - 1 ? " " : "")
          );
        }).join("");
        reelLines.push({
          at: Math.max(0, Number(line.at) || 0),
          pop: Math.max(0.2, Number(line.pop) || 1.2),
          chars: words.map(function (w) { return w.replace(/[^A-Za-z0-9]/g, "").length || 1; }),
          el: null,
          wordEls: [],
          wordAt: []
        });
        html.push(
          '<p class="kl" data-role="far" data-index="' + li + '">' +
          '<span class="kl-body">' + parts + "</span></p>"
        );
      });
      if (!reelLines.length) return;
      reelEl.innerHTML = html.join("");
      var nodes = reelEl.querySelectorAll(".kl");
      reelRule = reelEl.querySelector(".lr-rule i");
      reelLines.forEach(function (line, li) {
        line.el = nodes[li] || null;
        line.wordEls = line.el ? line.el.querySelectorAll(".kw") : [];
        var sum = line.chars.reduce(function (a, b) { return a + b; }, 0) || 1;
        var acc = 0;
        line.wordAt = line.chars.map(function (n) {
          var start = acc;
          acc += n;
          return start / sum;
        });
      });
    }

    function reelSetLine(index) {
      reelLineNow = index;
      reelLines.forEach(function (line, li) {
        if (!line.el) return;
        var role =
          li === index ? "current" :
          li === index + 1 ? "next" :
          li === index - 1 ? "prev" : "far";
        if (line.el.getAttribute("data-role") === role) return;
        line.el.setAttribute("data-role", role);
        if (role !== "current") {
          for (var w = 0; w < line.wordEls.length; w += 1) {
            line.wordEls[w].removeAttribute("data-on");
          }
        }
      });
    }

    function reelTick() {
      reelFrame = 0;
      if (mode !== "reflections") return;
      if (refPhase !== "playing") {
        sync();
        return;
      }
      if (refYtState === 1 || refYtState === -1) refSample();
      var nowRef = refElapsedNow();
      if (nowRef >= refTotal - 0.02) {
        refElapsed = refTotal;
        switchToSide();
        return;
      }
      var t = Math.max(0, nowRef - reelStart);
      if (reelEl && reelLines.length) {
        var idx = 0;
        for (var i = 0; i < reelLines.length; i += 1) {
          if (t >= reelLines[i].at) idx = i;
          else break;
        }
        if (idx !== reelLineNow) reelSetLine(idx);
        var line = reelLines[idx];
        if (line && line.el) {
          var local = t - line.at;
          for (var w = 0; w < line.wordEls.length; w += 1) {
            var on = local >= line.wordAt[w] * line.pop;
            if (on !== line.wordEls[w].hasAttribute("data-on")) {
              if (on) line.wordEls[w].setAttribute("data-on", "");
              else line.wordEls[w].removeAttribute("data-on");
            }
          }
          if (reelRule) {
            var nextAt = idx + 1 < reelLines.length ? reelLines[idx + 1].at : refTotal;
            var prog = Math.max(0, Math.min(1, local / Math.max(0.4, nextAt - line.at)));
            reelRule.style.transform = "scaleX(" + prog.toFixed(3) + ")";
          }
        }
      }
      sync();
      if (mode === "reflections" && refPhase === "playing") reelFrame = requestAnimationFrame(reelTick);
    }

    var reelAway = false;
    var reelAwayQueued = false;

    function syncReelAway() {
      var y = window.scrollY || window.pageYOffset || 0;
      var away = y > 56;
      var changed = away !== reelAway;
      reelAway = away;
      if (reelEl && changed) reelEl.classList.toggle("is-away", away);
    }

    window.addEventListener(
      "scroll",
      function () {
        if (reelAwayQueued) return;
        reelAwayQueued = true;
        requestAnimationFrame(function () {
          reelAwayQueued = false;
          syncReelAway();
        });
      },
      { passive: true }
    );
    window.addEventListener("resize", syncReelAway);

    function reelShow() {
      buildReel();
      if (reelEl && reelLines.length) {
        reelEl.setAttribute("data-playing", "true");
        reelEl.classList.add("is-live");
        syncReelAway();
        if (reelAway) reelEl.classList.add("is-away");
      }
      if (!reelFrame) reelFrame = requestAnimationFrame(reelTick);
    }

    function reelPlaying(on) {
      if (!reelEl || !reelLines.length) return;
      reelEl.setAttribute("data-playing", on ? "true" : "false");
      if (on && !reelFrame && refPhase === "playing") reelFrame = requestAnimationFrame(reelTick);
    }

    function reelHide() {
      if (reelFrame) {
        cancelAnimationFrame(reelFrame);
        reelFrame = 0;
      }
      reelLineNow = -1;
      if (reelEl) {
        reelEl.classList.remove("is-live");
        reelEl.setAttribute("data-playing", "false");
      }
    }

    /* ---------- reflections excerpt via YouTube embed ---------- */

    function preloadReflections() {
      if (!introActive || !refVideoIds.length || yt.dead) return;
      if (window.YT && window.YT.Player) {
        if (!yt.player && !yt.ready) ytInit();
        return;
      }
      if (yt.apiAsked) return;
      yt.apiAsked = true;
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof prev === "function") {
          try { prev(); } catch (err) {}
        }
        if (mode === "reflections" && !yt.dead && !yt.player) ytInit();
      };
      var tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      tag.onerror = function () {
        yt.dead = true;
        if (refPhase === "starting" || refPhase === "buffering") switchToSide();
      };
      document.head.appendChild(tag);
    }

    function ytInit() {
      if (!yt.host || !window.YT || !window.YT.Player) return;
      var vid = refVideoIds[yt.index];
      if (!vid) {
        yt.dead = true;
        return;
      }
      var token = ++yt.token;
      if (yt.player) {
        try {
          if (typeof yt.player.destroy === "function") yt.player.destroy();
        } catch (err) {}
      }
      yt.ready = false;
      yt.player = null;
      yt.host.innerHTML = '<div id="ytPlayerNode"></div>';
      try {
        yt.player = new YT.Player("ytPlayerNode", {
          width: 320,
          height: 180,
          videoId: vid,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            iv_load_policy: 3,
            fs: 0,
            start: Math.floor(refStartAt)
          },
          events: {
            onReady: function () {
              if (token !== yt.token) return;
              yt.ready = true;
              /* Park the player on the chorus line while the loader is
                 still up, so playback starts as soon as the call comes. */
              if (mode === "reflections" && refPhase === "armed") {
                try {
                  yt.player.cueVideoById({ videoId: vid, startSeconds: refStartAt });
                } catch (err) {}
              }
              if (mode === "reflections" && (refPhase === "starting" || refPhase === "buffering")) tryStartYt();
            },
            onStateChange: function (e) {
              if (token !== yt.token) return;
              ytState(e.data);
            },
            onError: function () {
              if (token !== yt.token) return;
              ytFailed();
            }
          }
        });
      } catch (err) {
        ytFailed();
      }
    }

    function armRefGuard() {
      if (refGuardTimer) clearTimeout(refGuardTimer);
      refGuardTimer = setTimeout(function () {
        refGuardTimer = 0;
        if (refPhase !== "starting" && refPhase !== "buffering") return;
        /* Do not sit in silence through every fallback: if nothing has
           played 16s after the call, let Side Street take over. */
        if (refElapsed <= 0 && refWaitStart && nowMs() - refWaitStart > 16000) {
          yt.dead = true;
          switchToSide();
          return;
        }
        ytFailed();
      }, 10000);
    }

    function tryStartYt() {
      if (mode !== "reflections" || (refPhase !== "starting" && refPhase !== "buffering")) return;
      preloadReflections();
      if (yt.dead) {
        switchToSide();
        return;
      }
      if (!yt.ready || !yt.player) return;
      setRefPhase("buffering");
      armRefGuard();
      try {
        yt.player.seekTo(refStartAt, true);
        yt.player.unMute();
        yt.player.setVolume(100);
        yt.player.playVideo();
      } catch (err) {
        ytFailed();
      }
    }

    function ytFailed() {
      if (mode !== "reflections" || refPhase === "done") return;
      if (refPhase === "playing" || refPhase === "paused" || refElapsed > 0) {
        switchToSide();
        return;
      }
      yt.index += 1;
      if (yt.index >= refVideoIds.length || !window.YT || !window.YT.Player || !yt.host) {
        yt.dead = true;
        if (refPhase === "starting" || refPhase === "buffering") switchToSide();
        return;
      }
      ytInit();
    }

    /* If the stream stalls mid-excerpt without erroring, hand over to
       Side Street after eight seconds instead of sitting on a frozen line. */
    function clearRefStall() {
      if (refStallTimer) {
        clearTimeout(refStallTimer);
        refStallTimer = 0;
      }
    }

    function armRefStall() {
      if (refStallTimer) clearTimeout(refStallTimer);
      refStallTimer = setTimeout(function () {
        refStallTimer = 0;
        if (mode === "reflections" && refPhase === "playing" && !refClock.run) switchToSide();
      }, 8000);
    }

    function refBeganPlaying() {
      if (mode !== "reflections" || refPhase === "done") return;
      if (refPhase === "playing") {
        /* Back from a mid-play buffer: re-lock to the player clock. */
        if (!refClock.run) {
          clearRefStall();
          refSample();
          scheduleRefSwitch();
        }
        return;
      }
      if (refPhase !== "starting" && refPhase !== "buffering" && refPhase !== "paused") return;
      if (refGuardTimer) {
        clearTimeout(refGuardTimer);
        refGuardTimer = 0;
      }
      clearRefStall();
      setRefPhase("playing");
      refClock.synced = false;
      refSample();
      setPlaying(true);
      reelShow();
      scheduleRefSwitch();
      sync();
    }

    function refPausedByYt() {
      if (mode !== "reflections" || refPhase !== "playing") return;
      clearRefStall();
      pauseRefClock();
      setRefPhase("paused");
      setPlaying(false);
      reelPlaying(false);
      if (!audio.paused) audio.pause();
      sync();
    }

    function ytState(state) {
      if (mode !== "reflections") return;
      refYtState = state;
      if (state === 1) refBeganPlaying();
      else if (state === 2) refPausedByYt();
      else if (state === 3) {
        if (refPhase === "starting" || refPhase === "buffering") armRefGuard();
        else if (refPhase === "playing") {
          refHold();
          armRefStall();
        }
      } else if (state === 0 && (refPhase === "playing" || refPhase === "paused" || refPhase === "buffering")) {
        switchToSide();
      }
    }

    function pauseRefClock() {
      refHold();
      if (refSwitchTimer) {
        clearTimeout(refSwitchTimer);
        refSwitchTimer = 0;
      }
    }

    /* Backstop for the frame loop: if the tab was in the background the
       rAF switch may be late, so a timer checks the same playback cursor. */
    function scheduleRefSwitch() {
      if (refSwitchTimer) clearTimeout(refSwitchTimer);
      var remain = Math.max(0, refTotal - refElapsedNow());
      refSwitchTimer = setTimeout(function () {
        refSwitchTimer = 0;
        if (mode !== "reflections" || refPhase === "done" || refPhase !== "playing") return;
        if (refElapsedNow() < refTotal - 0.05) {
          scheduleRefSwitch();
          return;
        }
        refElapsed = refTotal;
        switchToSide();
      }, remain * 1000 + 30);
    }

    function startReflections() {
      if (mode !== "reflections" || refPhase !== "armed") return;
      setRefPhase("starting");
      preloadReflections();
      if (yt.dead) {
        switchToSide();
        return;
      }
      refWaitStart = nowMs();
      armRefGuard();
      tryStartYt();
    }

    function switchToSide() {
      if (mode === "side") return;
      if (refGuardTimer) {
        clearTimeout(refGuardTimer);
        refGuardTimer = 0;
      }
      if (refSwitchTimer) {
        clearTimeout(refSwitchTimer);
        refSwitchTimer = 0;
      }
      if (refPhase === "playing") refElapsed = refElapsedNow();
      refClock.run = false;
      refClock.synced = false;
      refYtState = -1;
      clearRefStall();
      setRefPhase("done");
      mode = "side";
      reelHide();
      try {
        if (yt.player && yt.ready) {
          yt.player.stopVideo();
          yt.player.mute();
        }
      } catch (err) {}
      fillTrack("side");
      applyRate();
      audio.muted = false;
      audio.volume = 1;
      try {
        audio.currentTime = 0;
      } catch (err) {}
      var started = audio.play();
      if (started && started.catch) {
        started.catch(function () {
          if (time) time.textContent = "Press Play";
          setPlaying(false);
        });
      }
      setPlaying(true);
      sideKick();
      sync();
    }

    function toggleReflections() {
      if (mode !== "reflections") return;
      if (refPhase === "playing") {
        if (!audio.paused) audio.pause();
        try {
          if (yt.player && yt.ready) yt.player.pauseVideo();
        } catch (err) {}
        return;
      }
      if (refPhase === "paused") {
        audio.muted = true;
        if (audio.paused) {
          var started = audio.play();
          if (started && started.catch) started.catch(function () {});
        }
        try {
          if (yt.player && yt.ready) yt.player.playVideo();
        } catch (err) {}
        return;
      }
      if (refPhase === "starting" || refPhase === "buffering") tryStartYt();
    }

    /* ---------- drag the player anywhere ---------- */

    var grip = $("soundGrip");
    var POS_KEY = "sound-pos-v1";
    var drag = null;

    function clampPlace(x, y) {
      var w = panel.offsetWidth;
      var h = (dock && dock.offsetHeight) || 0;
      var pad = 8;
      return {
        x: Math.min(Math.max(pad, x), Math.max(pad, window.innerWidth - w - pad)),
        y: Math.min(Math.max(pad, y), Math.max(pad, window.innerHeight - h - pad))
      };
    }

    function fitPanel() {
      if (!inner || !dock) return;
      var r = dock.getBoundingClientRect();
      var gap = 10;
      var pad = 8;
      var above = Math.max(0, r.top - gap - pad);
      var below = Math.max(0, window.innerHeight - r.bottom - gap - pad);
      var natural = inner.scrollHeight || inner.offsetHeight || 0;
      var low = above < Math.min(natural, 260) && below > above;
      panel.classList.toggle("is-low", low);
      if (panel.classList.contains("is-placed")) {
        var room = low ? below : above;
        inner.style.maxHeight = Math.round(Math.max(140, Math.min(room, 560))) + "px";
      } else {
        inner.style.maxHeight = "";
      }
    }

    function place(x, y, save) {
      if (!dock) return;
      var p = clampPlace(x, y);
      panel.classList.add("is-placed");
      panel.style.left = p.x + "px";
      panel.style.top = p.y + "px";
      fitPanel();
      if (save) {
        try {
          localStorage.setItem(POS_KEY, JSON.stringify(p));
        } catch (err) {}
      }
    }

    function resetPlace() {
      panel.classList.remove("is-placed", "is-low", "is-dragging");
      panel.style.left = "";
      panel.style.top = "";
      if (inner) inner.style.maxHeight = "";
      try {
        localStorage.removeItem(POS_KEY);
      } catch (err) {}
      scheduleTuck();
    }

    var panelGrip = $("soundPanelGrip");
    var panelTop = inner && inner.querySelector(".sound-top");

    function beginDrag(surface, e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.target.closest && e.target.closest("button, input, a, label")) return;
      var r = panel.getBoundingClientRect();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left, top: r.top, moved: false };
      panel.classList.add("is-dragging");
      try {
        surface.setPointerCapture(e.pointerId);
      } catch (err) {}
      e.preventDefault();
    }

    function moveDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      var dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
      drag.moved = true;
      place(drag.left + dx, drag.top + dy, false);
    }

    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      panel.classList.remove("is-dragging");
      if (panel.classList.contains("is-placed")) {
        var r = panel.getBoundingClientRect();
        place(r.left, r.top, true);
      }
    }

    /* Both the dock and the open lyrics header are grab handles: either
       one moves the whole player, and the spot is saved the same way. */
    function attachDrag(surface) {
      if (!surface) return;
      surface.addEventListener("pointerdown", function (e) {
        beginDrag(surface, e);
      });
      surface.addEventListener("pointermove", moveDrag);
      surface.addEventListener("pointerup", endDrag);
      surface.addEventListener("pointercancel", endDrag);
      surface.addEventListener("dblclick", function (e) {
        if (e.target.closest && e.target.closest("button, input, a, label")) return;
        resetPlace();
      });
    }

    function gripKeys(e) {
      var step = e.shiftKey ? 48 : 18;
      var r = panel.getBoundingClientRect();
      if (e.key === "ArrowLeft") place(r.left - step, r.top, true);
      else if (e.key === "ArrowRight") place(r.left + step, r.top, true);
      else if (e.key === "ArrowUp") place(r.left, r.top - step, true);
      else if (e.key === "ArrowDown") place(r.left, r.top + step, true);
      else if (e.key === "Enter" || e.key === " ") resetPlace();
      else return;
      e.preventDefault();
    }

    attachDrag(dock);
    attachDrag(panelTop);
    if (grip) grip.addEventListener("keydown", gripKeys);
    if (panelGrip) panelGrip.addEventListener("keydown", gripKeys);

    if (dock) {
      window.addEventListener("resize", function () {
        if (!panel.classList.contains("is-placed")) {
          fitPanel();
          return;
        }
        var r = dock.getBoundingClientRect();
        place(r.left, r.top, true);
      });

      requestAnimationFrame(function () {
        try {
          var saved = JSON.parse(localStorage.getItem(POS_KEY) || "null");
          if (saved && isFinite(saved.x) && isFinite(saved.y)) place(saved.x, saved.y, false);
        } catch (err) {}
        fitPanel();
      });
    }

    if (play) {
      play.addEventListener("click", function () {
        if (mode === "reflections") {
          toggleReflections();
          return;
        }
        if (audio.paused) {
          var started = audio.play();
          if (started && started.catch) {
            started.catch(function () {
              if (time) time.textContent = "The audio did not load";
            });
          }
        } else {
          audio.pause();
        }
      });
    }

    audio.addEventListener("play", function () {
      if (mode !== "side") return;
      setPlaying(true);
      sideKick();
    });
    audio.addEventListener("playing", function () {
      if (mode !== "side") return;
      setPlaying(true);
      sideKick();
    });
    audio.addEventListener("pause", function () {
      if (mode !== "side") return;
      setPlaying(false);
      sideHalt();
    });
    audio.addEventListener("ended", function () {
      sideHalt();
      sync();
    });
    audio.addEventListener("timeupdate", function () {
      if (mode === "side") sync();
    });
    audio.addEventListener("loadedmetadata", function () {
      if (mode === "side") sync();
    });
    audio.addEventListener("error", function () {
      if (mode === "side" && time) time.textContent = "The audio did not load";
    });

    /* The opening screen's hold is the first gesture on the page. Side
       Street is primed inaudible and kept looping silently so the switch
       after the Reflections excerpt can unmute without a new gesture. The reveal
       itself waits one second after the burst, then plays the Reflections
       excerpt. A released hold rewinds Side Street. Repeat visits skip
       all of this and play Side Street from the Play button. */
    function primeIntro() {
      if (!introActive || introDone || introPrimed) return;
      introPrimed = true;
      var token = ++primeToken;
      audio.muted = true;
      var started = audio.play();
      if (started && started.catch) {
        started.catch(function () {
          if (token !== primeToken) return;
          introPrimed = false;
          audio.muted = false;
        });
      }
      preloadReflections();
    }

    function cancelIntro() {
      if (!introActive || introDone || !introPrimed) return;
      primeToken += 1;
      introPrimed = false;
      audio.pause();
      audio.muted = false;
      try {
        audio.currentTime = 0;
      } catch (err) {}
      if (bar) bar.style.transform = "scaleX(0)";
      sync();
    }

    function startIntro() {
      if (!introActive || introDone) return;
      introDone = true;
      primeToken += 1;
      introPrimed = false;
      audio.muted = true;
      if (audio.paused) {
        try {
          audio.currentTime = 0;
        } catch (err) {}
        var started = audio.play();
        if (started && started.catch) started.catch(function () {});
      }
      setPlaying(false);
      fillTrack("reflections");
      sync();
      setRefPhase("armed");
      if (refSwitchTimer) clearTimeout(refSwitchTimer);
      refSwitchTimer = setTimeout(function () {
        refSwitchTimer = 0;
        startReflections();
      }, introWaitMs);
    }

    window.addEventListener("intro:hold", primeIntro);
    window.addEventListener("intro:cancel", cancelIntro);
    window.addEventListener("intro:burst", startIntro);

    fillTrack(mode);
    setRefPhase(refPhase);
    syncReelAway();
    sync();
    preloadReflections();

    function setOpen(on) {
      panel.classList.toggle("is-open", on);
      syncPanel();
      fitPanel();
      if (on) {
        if (close) close.focus();
      } else if (tab && inner && inner.contains(document.activeElement)) {
        tab.focus();
      }
    }

    /* Closing a panel the visitor opened from the tucked button returns
       to the round button while the parked dock would still sit on copy. */
    function dismiss() {
      if (!isOpen()) return;
      setOpen(false);
      if (mini && colliding && manual && !panel.classList.contains("is-placed")) {
        manual = false;
        panel.classList.add("is-mini");
        if (panel.contains(document.activeElement)) mini.focus({ preventScroll: true });
      }
    }

    if (tab) {
      tab.addEventListener("click", function () {
        setOpen(!isOpen());
      });
    }
    if (close) {
      close.addEventListener("click", function () {
        dismiss();
      });
    }
    if (scrim) {
      scrim.addEventListener("click", function () {
        dismiss();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss();
        return;
      }
      if (e.key !== "Tab") return;
      var items = focusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    /* ---------- keep the parked dock clear of page content ---------- */

    var content = [];
    var contentDirty = true;
    var tuckRaf = 0;
    var resizeTuck = 0;

    /* Everything in the page that a visitor reads or clicks. Text nodes
       give tight boxes, so a stretched link or a full-width row does not
       count where it has no words. */
    function collectContent() {
      contentDirty = false;
      var mainEl = $("main") || document.body;
      var out = [];
      var seen = new Set();
      var skip = '[aria-hidden="true"], noscript, template, script, style';
      var walker = document.createTreeWalker(mainEl, NodeFilter.SHOW_TEXT, null);
      var node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        var el = node.parentElement;
        if (!el || seen.has(el) || el.closest(skip)) continue;
        seen.add(el);
        out.push(el);
      }
      var extras = mainEl.querySelectorAll(
        'button, a, input, textarea, select, summary, label, [role="button"]'
      );
      Array.prototype.forEach.call(extras, function (el) {
        if (seen.has(el) || el.closest(skip)) return;
        if (el.classList.contains("work-cover-hit")) return;
        if (el.textContent && el.textContent.trim()) return;
        seen.add(el);
        out.push(el);
      });
      content = out;
    }

    function parkRect() {
      if (!parking || !dock) return null;
      var p = parking.getBoundingClientRect();
      var h = dock.offsetHeight || 84;
      return { left: p.left, right: p.right, top: p.bottom - h, bottom: p.bottom };
    }

    function inClosedDetails(el) {
      var d = el.closest ? el.closest("details:not([open])") : null;
      while (d) {
        var s = null;
        for (var k = 0; k < d.children.length; k++) {
          if (d.children[k].tagName === "SUMMARY") {
            s = d.children[k];
            break;
          }
        }
        if (!s || !s.contains(el)) return true;
        d = d.parentElement ? d.parentElement.closest("details:not([open])") : null;
      }
      return false;
    }

    /* Rectangles ignore clipping, so a closed ledger or a slide parked
       outside its viewport would read as if it sat under the dock. */
    function clippedOut(el, r) {
      if (inClosedDetails(el)) return true;
      var box = {
        left: Math.max(r.left, 0),
        right: Math.min(r.right, window.innerWidth),
        top: Math.max(r.top, 0),
        bottom: Math.min(r.bottom, window.innerHeight)
      };
      if (box.right <= box.left || box.bottom <= box.top) return true;
      var n = el;
      while (n && n !== document.body && n !== document.documentElement) {
        if (n.nodeType === 1) {
          var cs = getComputedStyle(n);
          if (cs.visibility === "hidden" || cs.display === "none") return true;
          if (cs.contentVisibility === "hidden") return true;
          if (parseFloat(cs.opacity) < 0.05) return true;
          if (n !== el) {
            var clipX = cs.overflowX !== "visible";
            var clipY = cs.overflowY !== "visible";
            if (clipX || clipY) {
              var cr = n.getBoundingClientRect();
              if (clipX) {
                box.left = Math.max(box.left, cr.left);
                box.right = Math.min(box.right, cr.right);
              }
              if (clipY) {
                box.top = Math.max(box.top, cr.top);
                box.bottom = Math.min(box.bottom, cr.bottom);
              }
              if (box.right <= box.left || box.bottom <= box.top) return true;
            }
          }
        }
        n = n.parentElement;
      }
      return box.right <= box.left || box.bottom <= box.top;
    }

    function contentHit(rect) {
      if (!rect) return null;
      var pad = 8;
      var left = rect.left - pad;
      var right = rect.right + pad;
      var top = rect.top - pad;
      var bottom = rect.bottom + pad;
      for (var i = 0; i < content.length; i++) {
        var el = content[i];
        if (!el.isConnected) {
          contentDirty = true;
          continue;
        }
        var r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        if (r.right <= left || r.left >= right || r.bottom <= top || r.top >= bottom) continue;
        if (clippedOut(el, r)) continue;
        return el;
      }
      return null;
    }

    function checkTuck() {
      if (panel.classList.contains("is-placed")) {
        colliding = false;
        manual = false;
        panel.classList.remove("is-mini");
        return;
      }
      var rect = parkRect();
      if (!rect) return;
      colliding = !!contentHit(rect);
      if (colliding) {
        if (manual || panel.classList.contains("is-mini")) return;
        if (isOpen()) setOpen(false);
        panel.classList.add("is-mini");
        if (mini && panel.contains(document.activeElement)) mini.focus({ preventScroll: true });
      } else {
        manual = false;
        if (!panel.classList.contains("is-mini")) return;
        panel.classList.remove("is-mini");
        if (mini && document.activeElement === mini && tab) tab.focus({ preventScroll: true });
      }
    }

    function scheduleTuck() {
      if (tuckRaf) return;
      tuckRaf = requestAnimationFrame(function () {
        tuckRaf = 0;
        if (contentDirty) collectContent();
        checkTuck();
      });
    }

    function refreshContent() {
      contentDirty = true;
      scheduleTuck();
    }

    if (mini) {
      mini.addEventListener("click", function () {
        manual = true;
        panel.classList.remove("is-mini");
        setOpen(true);
      });
    }

    var settleA = 0;
    var settleB = 0;

    function onScrollTuck() {
      scheduleTuck();
      if (settleA) clearTimeout(settleA);
      if (settleB) clearTimeout(settleB);
      settleA = setTimeout(scheduleTuck, 150);
      settleB = setTimeout(scheduleTuck, 550);
    }

    window.addEventListener("scroll", onScrollTuck, { passive: true });
    window.addEventListener("resize", function () {
      if (resizeTuck) clearTimeout(resizeTuck);
      resizeTuck = setTimeout(refreshContent, 120);
    });
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(refreshContent);
    }
    window.addEventListener("load", refreshContent);
    var mainWatch = $("main");
    if (mainWatch) {
      mainWatch.addEventListener("transitionend", scheduleTuck, true);
      mainWatch.addEventListener("animationend", scheduleTuck, true);
      if (window.MutationObserver) {
        new MutationObserver(refreshContent).observe(mainWatch, {
          childList: true,
          subtree: true
        });
      }
    }
    collectContent();
    requestAnimationFrame(checkTuck);

    syncPanel();
  }
  /* ---------- morph navigation ---------- */

  function morphSetup() {
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;
      var hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      var target = document.getElementById(hash.slice(1));
      if (!target) return;
      e.preventDefault();
      morphNavigate(target);
    });

    /* Back and forward change the hash without a click. Land on the
       matching section instead of leaving the page where it was. */
    window.addEventListener("popstate", function () {
      var target = document.getElementById(location.hash ? location.hash.slice(1) : "");
      if (!target) return;
      var html = document.documentElement;
      var prev = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      void html.offsetHeight;
      window.scrollTo(0, landingTop(target));
      html.style.scrollBehavior = prev;
    });
  }

  /* ---------- work deck: one project per screen, driven by native scroll ---------- */

  function workDeckSetup() {
    var section = $("work");
    var track = $("workList");
    if (!section || !track) return;
    var stage = section.querySelector(".work-stage");
    var viewport = section.querySelector(".work-viewport");
    var slides = Array.prototype.slice.call(track.querySelectorAll(".work-slide"));
    if (!stage || !viewport || slides.length < 2) return;

    var mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    var numEl = $("workDeckNum");
    var totalEl = $("workDeckTotal");
    var nameEl = $("workDeckName");
    var srEl = $("workDeckSr");
    var ticksEl = $("workDeckTicks");
    var hudEl = $("workDeckUI");
    var prevBtn = $("workDeckPrev");
    var nextBtn = $("workDeckNext");
    var slots = slides.map(function (s) {
      return s.querySelector(".work-slot");
    });
    var titles = slides.map(function (s) {
      var h = s.querySelector("h3");
      return h ? h.textContent.replace(/\s+/g, " ").trim() : "Project";
    });

    /* Each case gets a twin capture: the still alone, parked at the stage
       origin, folded onto the slot with a transform. The real card behind
       it never moves, so a fold costs no layout. The twin is decorative:
       its link is untabbable and the whole layer is out of the a11y tree. */
    var cines = slides.map(function (s) {
      var cover = s.querySelector(".work-cover");
      var frame = cover ? cover.querySelector(".work-cover-frame") : null;
      if (!frame || !cover.parentNode) return null;
      var cine = document.createElement("div");
      cine.className = "work-cine";
      cine.setAttribute("aria-hidden", "true");
      var twin = frame.cloneNode(true);
      Array.prototype.forEach.call(twin.querySelectorAll("a"), function (a) {
        a.setAttribute("tabindex", "-1");
      });
      /* An inner rig carries the mid-flight 3D swing and sheen, while the
         outer layer keeps the exact translate/scale mapping to the slot. */
      var rig = document.createElement("div");
      rig.className = "work-cine-rig";
      rig.appendChild(twin);
      cine.appendChild(rig);
      cover.parentNode.insertBefore(cine, cover);
      return cine;
    });
    /* Natural size of each still, so the flying twin can reproduce an
       object-fit cover crop exactly at every step of the fold. */
    var nats = slides.map(function (s) {
      var img = s.querySelector(".work-cover .work-cover-frame img");
      if (!img) return { w: 1280, h: 800 };
      return {
        w: Number(img.getAttribute("width")) || 1280,
        h: Number(img.getAttribute("height")) || 800
      };
    });
    var geoms = slides.map(function () {
      return null;
    });

    if (totalEl) totalEl.textContent = String(slides.length).padStart(2, "0");

    /* The local timeline for every project, in scroll units:
       0.00 - 0.03  the capture arrives full-bleed, clean
       0.03 - 0.25  overlay title lifts letter by letter
       0.25 - 0.57  the capture folds through 3D into the case slot
       0.40 - 0.71  title, copy, stats, tags and case notes choreograph in
       0.71 - 0.845 the opened case holds, fully readable, chips bobbing
       0.845- 1.00 the case recedes in depth as the next cover sweeps in
       The last project stops at 0.88, then the section releases. */
    var SPAN = 1.6;
    var P_LAST = 0.88;
    var P_MIN_A = 0.25;
    var P_MIN_B = 0.57;
    var P_TXT_A = 0.4;
    var P_TXT_B = 0.71;
    var P_EXIT = 0.845;
    var phaseEl = $("workDeckPhase");
    var meterEl = $("workDeckMeter");
    var lean = document.documentElement.classList.contains("is-lean");
    var accs = slides.map(function (s) {
      var m = /^#([0-9a-f]{6})$/i.exec(s.style.getPropertyValue("--acc").trim());
      if (!m) return [242, 239, 232];
      var n = parseInt(m[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    });
    var lastTint = "";
    var lastPhase = "";

    function mixAccent(a, b, t) {
      return (
        "rgb(" + Math.round(a[0] + (b[0] - a[0]) * t) +
        "," + Math.round(a[1] + (b[1] - a[1]) * t) +
        "," + Math.round(a[2] + (b[2] - a[2]) * t) + ")"
      );
    }

    function seg(v, a, b) {
      return Math.max(0, Math.min(1, (v - a) / (b - a)));
    }

    function ease(t) {
      return t * t * (3 - 2 * t);
    }

    /* Footer number is a rolling drum: two digit strips, tens and ones. */
    var stripHTML = "01234567890"
      .split("")
      .map(function (d) {
        return "<i>" + d + "</i>";
      })
      .join("");
    var odoTens = null;
    var odoOnes = null;
    if (numEl) {
      numEl.innerHTML =
        '<span class="odo" aria-hidden="true">' +
        '<span class="odo-col"><span class="odo-strip" data-odo="tens">' + stripHTML + "</span></span>" +
        '<span class="odo-col"><span class="odo-strip" data-odo="ones">' + stripHTML + "</span></span>" +
        "</span>";
      numEl.setAttribute("aria-hidden", "true");
      odoTens = numEl.querySelector('[data-odo="tens"]');
      odoOnes = numEl.querySelector('[data-odo="ones"]');
    }

    /* The active project name rolls vertically between slides. */
    var nameRoll = null;
    if (nameEl) {
      nameEl.innerHTML =
        '<span class="deck-name-roll" aria-hidden="true">' +
        titles
          .map(function (t) {
            return '<span class="deck-roll-name">' + esc(t) + "</span>";
          })
          .join("") +
        "</span>";
      nameEl.setAttribute("aria-hidden", "true");
      nameRoll = nameEl.querySelector(".deck-name-roll");
    }

    if (ticksEl) {
      ticksEl.innerHTML = titles
        .map(function (t, i) {
          return (
            '<button type="button" class="deck-tick" data-go="' + i + '" data-label="' +
            esc(t) + '" aria-label="Go to ' + esc(t) + '"><i></i></button>'
          );
        })
        .join("");
    }
    var ticks = ticksEl ? Array.prototype.slice.call(ticksEl.children) : [];

    var on = false;
    var current = -1;
    var resizeRaf = 0;
    var step = 0;
    var width = 0;
    var gMax = 0;
    var topAbs = 0;
    var target = 0;
    var shown = 0;
    var lead = -1;
    var rafId = 0;

    function docTop() {
      return window.scrollY || window.pageYOffset || 0;
    }

    function sectionTop() {
      return section.getBoundingClientRect().top + docTop();
    }

    function measure() {
      if (!on) return;
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      step = Math.max(280, Math.round(vh * 0.82));
      gMax = ((slides.length - 1) + P_LAST) * SPAN;
      section.style.height = vh + Math.round(gMax * step) + "px";
      width = viewport.clientWidth || document.documentElement.clientWidth || window.innerWidth;
      /* Where each capture starts and parks, in the offset parent's
         space (the grid that holds the case slot). The same numbers go
         into a plain object for the twin capture, so the frame loop
         never has to read layout. */
      slides.forEach(function (s, i) {
        var slot = slots[i];
        var host = s.querySelector(".slide-grid") || s;
        var sr = s.getBoundingClientRect();
        var hr = host.getBoundingClientRect();
        if (!slot) {
          geoms[i] = null;
          return;
        }
        var rr = slot.getBoundingClientRect();
        s.style.setProperty("--fx", (sr.left - hr.left).toFixed(2) + "px");
        s.style.setProperty("--fy", (sr.top - hr.top).toFixed(2) + "px");
        s.style.setProperty("--fw", sr.width.toFixed(2) + "px");
        s.style.setProperty("--fh", sr.height.toFixed(2) + "px");
        s.style.setProperty("--tx", (rr.left - hr.left).toFixed(2) + "px");
        s.style.setProperty("--ty", (rr.top - hr.top).toFixed(2) + "px");
        s.style.setProperty("--tw", rr.width.toFixed(2) + "px");
        s.style.setProperty("--th", rr.height.toFixed(2) + "px");
        /* The twin is the capture frame only (no browser bar), so it
           parks on the frame rect, not the whole card. Measure the frame
           while the card itself is hidden so the rect is real. */
        var frameEl = s.querySelector(".work-cover .work-cover-frame");
        var fr = frameEl ? frameEl.getBoundingClientRect() : rr;
        if (fr.width < 4 || fr.height < 4) fr = rr;
        geoms[i] = {
          fx: sr.left - hr.left,
          fy: sr.top - hr.top,
          fw: sr.width,
          fh: sr.height,
          tx: fr.left - hr.left,
          ty: fr.top - hr.top,
          tw: fr.width,
          th: fr.height
        };
      });
      topAbs = sectionTop();
    }

    function readX() {
      var g = (docTop() - topAbs) / step;
      if (g < 0) g = 0;
      else if (g > gMax) g = gMax;
      return g / SPAN;
    }
    function goTo(i) {
      if (!on) return;
      i = Math.max(0, Math.min(slides.length - 1, i));
      window.scrollTo({ top: topAbs + Math.round(i * SPAN * step), behavior: "smooth" });
    }

    function setActive(idx) {
      if (idx === current) return;
      current = idx;
      slides.forEach(function (s, i) {
        s.classList.toggle("is-active", i === idx);
        s.inert = i !== idx;
      });
      if (srEl) {
        srEl.textContent = "Project " + (idx + 1) + " of " + slides.length + ", " + titles[idx];
      }
      if (prevBtn) prevBtn.disabled = idx === 0;
      if (nextBtn) nextBtn.disabled = idx === slides.length - 1;
      ticks.forEach(function (b, i) {
        b.classList.toggle("is-on", i === idx);
        b.classList.toggle("is-past", i < idx);
        if (i === idx) b.setAttribute("aria-current", "true");
        else b.removeAttribute("aria-current");
      });
    }

    /* One slide's whole visual state in a single write: progress, fold,
       text, and the twin's transform. Callers pass raw progress and the
       easing happens here exactly once. */
    function writeState(i, p) {
      var el = slides[i];
      if (!el) return;
      if (p < 0) p = 0;
      else if (p > 1) p = 1;
      if (i === slides.length - 1 && p > P_LAST) p = P_LAST;
      var m = ease(seg(p, P_MIN_A, P_MIN_B));
      var q = seg(p, P_TXT_A, P_TXT_B);
      var sw = Math.sin(Math.PI * m);
      el.style.setProperty("--p", p.toFixed(4));
      el.style.setProperty("--m", m.toFixed(4));
      el.style.setProperty("--q", q.toFixed(4));
      el.style.setProperty("--sw", sw.toFixed(4));
      el.classList.toggle("is-text", q > 0.004);
      el.classList.toggle("is-parked", q > 0.995);
      setSlideCounts(el, lean ? 1 : q);
      var cine = cines[i];
      var gm = geoms[i];
      if (cine && gm && gm.fw && gm.fh) {
        var nat = nats[i] || { w: 1280, h: 800 };
        var dx = m * (gm.tx - gm.fx);
        var dy = m * (gm.ty - gm.fy) - sw * 18;
        var sx = 1 + m * (gm.tw / gm.fw - 1);
        var sy = 1 + m * (gm.th / gm.fh - 1);
        /* Reproduce object-fit: cover inside the shrinking box. The
           cover scale is the larger ratio, so the crop re-frames exactly
           like the parked card and the crossfade has nothing to hide. */
        var k0 = Math.max(gm.fw / nat.w, gm.fh / nat.h);
        var k = Math.max((gm.fw * sx) / nat.w, (gm.fh * sy) / nat.h);
        cine.style.transform =
          "translate3d(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px,0) scale(" +
          sx.toFixed(5) + "," + sy.toFixed(5) + ")";
        cine.style.setProperty("--ix", (k / (k0 * sx)).toFixed(5));
        cine.style.setProperty("--iy", (k / (k0 * sy)).toFixed(5));
      }
    }

    function render(x) {
      if (!on) return;
      var maxIndex = slides.length - 1;
      var leadNow = Math.floor(x);
      if (leadNow < 0) leadNow = 0;
      else if (leadNow > maxIndex) leadNow = maxIndex;
      var pl = x - leadNow;
      if (pl < 0) pl = 0;
      else if (pl > 1) pl = 1;
      if (leadNow === maxIndex && pl > P_LAST) pl = P_LAST;
      var exit = leadNow < maxIndex ? ease(seg(pl, P_EXIT, 1)) : 0;
      var reels = leadNow + exit;
      track.style.transform = "translate3d(" + (-reels * width).toFixed(2) + "px,0,0)";

      /* Inside one fold only the lead moves. Everything behind it is
         parked, everything ahead is still full-bleed, so those slides
         are written once when the lead changes, not every frame. */
      if (leadNow !== lead) {
        for (var j = 0; j < slides.length; j += 1) {
          slides[j].style.setProperty("--exit", "0");
          slides[j].style.setProperty("--in", "1");
        }
        for (var i = 0; i < slides.length; i += 1) {
          if (i < leadNow) writeState(i, 1);
          else if (i > leadNow) writeState(i, 0);
        }
        lead = leadNow;
      }
      writeState(leadNow, pl);
      slides[leadNow].style.setProperty("--exit", exit.toFixed(4));
      if (leadNow < maxIndex) slides[leadNow + 1].style.setProperty("--in", exit.toFixed(4));

      /* The HUD accent blends into the next project's colour while the
         reel is already travelling, instead of snapping on arrival. */
      var nextAcc = accs[leadNow + 1] || accs[leadNow];
      var tint = mixAccent(accs[leadNow], nextAcc, exit);
      if (tint !== lastTint) {
        lastTint = tint;
        section.style.setProperty("--dacc", tint);
        if (hudEl) hudEl.style.setProperty("--dacc", tint);
      }
      if (phaseEl) {
        var ph = pl < P_MIN_A ? "Capture" : pl < P_MIN_B ? "Folding" : pl < P_EXIT ? "Case open" : "Next project";
        if (ph !== lastPhase) {
          lastPhase = ph;
          phaseEl.textContent = ph;
        }
      }
      if (meterEl) meterEl.style.setProperty("--wm", (leadNow === maxIndex ? pl / P_LAST : pl).toFixed(4));

      var v = Math.max(1, Math.min(slides.length, reels + 1));
      if (odoTens) odoTens.style.setProperty("--odo", (Math.floor(v / 10) % 10).toFixed(3));
      if (odoOnes) odoOnes.style.setProperty("--odo", (v % 10).toFixed(3));
      if (nameRoll) nameRoll.style.setProperty("--f", reels.toFixed(4));

      for (var t = 0; t < ticks.length; t += 1) {
        var fill = t < leadNow ? 1 : t === leadNow ? Math.min(1, pl / (t === maxIndex ? P_LAST : 1)) : 0;
        ticks[t].style.setProperty("--fill", fill.toFixed(3));
      }

      setActive(Math.round(reels));
    }

    /* The reel follows the scroll instead of mirroring it. A wheel notch
       lands over a few frames, so the fold reads as motion, not a jump;
       a real jump (tick, arrow, anchor) snaps rather than gliding across
       every project in between. */
    function follow() {
      rafId = 0;
      if (!on) return;
      var d = target - shown;
      if (Math.abs(d) > 2.5 || Math.abs(d) < 0.0004) shown = target;
      else shown += d * 0.26;
      render(shown);
      if (shown !== target) rafId = requestAnimationFrame(follow);
    }

    function setMode(enable) {
      if (enable === on) return;
      on = enable;
      section.classList.toggle("is-work-deck", on);
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (pRaf) cancelAnimationFrame(pRaf);
      pRaf = 0;
      pTx = pTy = pX = pY = 0;
      if (on) {
        measure();
        lead = -1;
        target = readX();
        shown = target;
        render(shown);
      } else {
        section.style.height = "";
        track.style.transform = "";
        section.style.removeProperty("--dacc");
        section.style.removeProperty("--px");
        section.style.removeProperty("--py");
        if (hudEl) hudEl.style.removeProperty("--dacc");
        if (meterEl) meterEl.style.removeProperty("--wm");
        lastTint = "";
        lastPhase = "";
        slides.forEach(function (s) {
          s.style.removeProperty("--p");
          s.style.removeProperty("--m");
          s.style.removeProperty("--q");
          s.style.removeProperty("--sw");
          s.style.removeProperty("--exit");
          s.style.removeProperty("--in");
          s.style.removeProperty("--fx");
          s.style.removeProperty("--fy");
          s.style.removeProperty("--fw");
          s.style.removeProperty("--fh");
          s.style.removeProperty("--tx");
          s.style.removeProperty("--ty");
          s.style.removeProperty("--tw");
          s.style.removeProperty("--th");
          s.classList.remove("is-active", "is-text", "is-parked");
          s.inert = false;
          setSlideCounts(s, 1);
        });
        cines.forEach(function (c) {
          if (c) {
            c.style.transform = "";
            c.style.removeProperty("--ix");
            c.style.removeProperty("--iy");
          }
        });
        ticks.forEach(function (b) {
          b.style.removeProperty("--fill");
          b.classList.remove("is-on", "is-past");
          b.removeAttribute("aria-current");
        });
        if (srEl) srEl.textContent = "";
        current = -1;
        lead = -1;
      }
    }

    /* Pointer parallax: a small per-frame lerp writes two custom
       properties on the section; the active slide's plates, orbit chips,
       ambient orbs and capture tilt against each other in CSS. */
    var pRaf = 0;
    var pTx = 0;
    var pTy = 0;
    var pX = 0;
    var pY = 0;

    function writeTilt() {
      pRaf = 0;
      if (!on) return;
      pX += (pTx - pX) * 0.2;
      pY += (pTy - pY) * 0.2;
      if (Math.abs(pTx - pX) < 0.002) pX = pTx;
      if (Math.abs(pTy - pY) < 0.002) pY = pTy;
      section.style.setProperty("--px", pX.toFixed(4));
      section.style.setProperty("--py", pY.toFixed(4));
      if (pX !== pTx || pY !== pTy) pRaf = requestAnimationFrame(writeTilt);
    }

    section.addEventListener("pointermove", function (e) {
      if (!on || lean || e.pointerType === "touch") return;
      var r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      pTx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      pTy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      if (!pRaf) pRaf = requestAnimationFrame(writeTilt);
    });
    section.addEventListener("pointerleave", function () {
      if (!on) return;
      pTx = 0;
      pTy = 0;
      if (!pRaf) pRaf = requestAnimationFrame(writeTilt);
    });

    window.addEventListener(
      "scroll",
      function () {
        if (!on) return;
        target = readX();
        if (!rafId) rafId = requestAnimationFrame(follow);
      },
      { passive: true }
    );

    function onResize() {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(function () {
        resizeRaf = 0;
        if (mq.matches !== on) setMode(mq.matches);
        else if (on) {
          measure();
          lead = -1;
          target = readX();
          shown = target;
          render(shown);
        }
      });
    }
    window.addEventListener("resize", onResize);
    if (mq.addEventListener) mq.addEventListener("change", onResize);
    else if (mq.addListener) mq.addListener(onResize);

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goTo(current - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goTo(current + 1);
      });
    }
    if (ticksEl) {
      ticksEl.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest(".deck-tick") : null;
        if (!b) return;
        goTo(Number(b.getAttribute("data-go")) || 0);
      });
    }
    document.addEventListener("keydown", function (e) {
      if (!on) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target;
      if (t && t.closest && t.closest("input, textarea, select, [contenteditable], .sound, .globe-wrap")) return;
      var r = stage.getBoundingClientRect();
      if (r.top > 1 || r.bottom < window.innerHeight - 1) return;
      e.preventDefault();
      goTo(current + (e.key === "ArrowRight" ? 1 : -1));
    });

    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () {
        if (!on) return;
        measure();
        lead = -1;
        target = readX();
        shown = target;
        render(shown);
      });
    }

    setMode(mq.matches);
  }

  /* ---------- work stack: scroll-driven motion for phones and tablets ---------- */

  function workStackSetup() {
    var section = $("work");
    var track = $("workList");
    if (!section || !track) return;
    var slides = Array.prototype.slice.call(track.querySelectorAll(".work-slide"));
    if (!slides.length) return;
    var mq = window.matchMedia("(max-width: 1023px) and (prefers-reduced-motion: no-preference)");
    var on = false;
    var raf = 0;

    function reset() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      slides.forEach(function (s) {
        s.style.removeProperty("--v");
        setSlideCounts(s, 1);
      });
      section.classList.remove("is-work-motion");
    }

    /* Each slide gets one 0..1 value tied to where it sits in the
       viewport. Everything inside reads that single variable, so a
       finger drag and a fling produce the same continuous motion. */
    function draw() {
      raf = 0;
      if (!on) return;
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      var sr = section.getBoundingClientRect();
      if (sr.bottom < -vh * 0.4 || sr.top > vh * 1.4) return;
      for (var i = 0; i < slides.length; i += 1) {
        var s = slides[i];
        var r = s.getBoundingClientRect();
        var start = vh * 0.94;
        /* Reveals finish by the time the slide's first screen settles.
           Tall slides shouldn't stretch the reveal across several screenfuls. */
        var dist = Math.max(1, Math.min(r.height * 0.58 + vh * 0.16, vh * 1.05));
        var v = (start - r.top) / dist;
        if (v < 0) v = 0;
        else if (v > 1) v = 1;
        s.style.setProperty("--v", v.toFixed(4));
        setSlideCounts(s, Math.max(0, Math.min(1, (v - 0.1) / 0.78)));
      }
    }

    function queue() {
      if (!on || raf) return;
      raf = requestAnimationFrame(draw);
    }

    function setOn(enable) {
      if (enable === on) return;
      on = enable;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (on) {
        section.classList.add("is-work-motion");
        draw();
      } else {
        reset();
      }
    }

    function onChange() {
      setOn(mq.matches && !document.documentElement.classList.contains("is-lean"));
    }

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", function () {
      onChange();
      queue();
    });
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
    onChange();
  }

  /* ---------- start ---------- */

  renderText();
  workDeckSetup();
  workStackSetup();

  /* The sections are drawn after the browser handles the #anchor, so
     an incoming link can land on the wrong spot. Fix it once here. */
  if (location.hash) {
    requestAnimationFrame(function () {
      var target = document.getElementById(location.hash.slice(1));
      if (target) {
        window.scrollTo({ top: landingTop(target), behavior: "auto" });
      }
    });
  }

  tick();
  setInterval(tick, 1000);
  navSetup();
  scrollSetup();
  receiptsSetup();
  ledgerSetup();
  reelSetup();
  sceneSetup();
  revealSetup();
  pointerSetup();
  copySetup();
  pagesSetup();
  morphSetup();
  soundSetup();
})();
