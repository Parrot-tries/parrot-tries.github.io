/* ------------------------------------------------------------------
   Turns the country outline JSON into typed arrays off the main thread.
   The page fetches this only when the map scrolls into view, so the
   parse cost never blocks a scroll or a tap on a slow device.
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  function unit(latDeg, lonDeg) {
    var p = (latDeg * Math.PI) / 180;
    var l = (lonDeg * Math.PI) / 180;
    return [Math.cos(p) * Math.cos(l), Math.sin(p), Math.cos(p) * Math.sin(l)];
  }

  function reply(message, transfer) {
    self.postMessage(message, transfer || []);
  }

  if (!self.fetch) {
    reply({ error: true });
    return;
  }

  fetch("data/countries.json")
    .then(function (r) {
      if (!r.ok) throw new Error("bad status");
      return r.json();
    })
    .then(function (data) {
      var shapes = [];
      var transfer = [];
      var features = data.features || [];
      for (var i = 0; i < features.length; i += 1) {
        var feature = features[i];
        var rings = [];
        var sourceRings = feature.r || [];
        for (var r = 0; r < sourceRings.length; r += 1) {
          var ring = sourceRings[r];
          var vec = new Float32Array(ring.length * 3);
          for (var k = 0; k < ring.length; k += 1) {
            var u = unit(ring[k][1], ring[k][0]);
            vec[k * 3] = u[0];
            vec[k * 3 + 1] = u[1];
            vec[k * 3 + 2] = u[2];
          }
          rings.push(vec.buffer);
          transfer.push(vec.buffer);
        }
        shapes.push({ n: feature.n, r: rings });
      }
      reply({ shapes: shapes }, transfer);
    })
    .catch(function () {
      reply({ error: true });
    });
})();
