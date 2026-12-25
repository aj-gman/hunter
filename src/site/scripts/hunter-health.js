(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HunterHealth = factory();
})(typeof window === 'undefined' ? null : window, function () {
  'use strict';
  // Mark values double as severity: empty, bashing, lethal, aggravated.
  var nextTargets = [[], [0], [1, 0, 2], [2, 1, 0]];
  var healingMinutes = [0, 15, 2 * 24 * 60, 7 * 24 * 60];

  function ordered(boxes, size) {
    // Keep temporarily hidden boxes in the save for when Health capacity goes back up.
    var visible = boxes.slice(0, size);
    while (visible.length < size) visible.push(0);
    visible.sort(function (a, b) { return b - a; });
    return visible.concat(boxes.slice(size));
  }

  function damage(boxes, size, type, points) {
    var result = ordered(boxes, size), targets = nextTargets[type];
    for (var p = 0; p < points; p++) {
      var applied = false;
      for (var t = 0; t < targets.length; t++) {
        var at = result.indexOf(targets[t]);
        if (at < 0 || at >= size) continue;
        // On a full lethal track, the next lethal point upgrades a lethal mark to aggravated.
        result[at] = type === 2 && targets[t] === 2 ? 3 : type;
        applied = true;
        break;
      }
      if (!applied) break;
    }
    return ordered(result, size);
  }

  function heal(boxes, size, elapsedMinutes) {
    var result = ordered(boxes, size), cleared = 0;
    if (!Number.isFinite(elapsedMinutes) || elapsedMinutes <= 0) return { boxes: result, cleared: cleared };
    // The full elapsed time applies to each damage type, rather than a shared pool.
    var quota = healingMinutes.map(function (rate) { return rate ? Math.floor(elapsedMinutes / rate) : 0; });
    for (var i = size - 1; i >= 0; i--) {
      var mark = result[i];
      if (!quota[mark]) continue;
      quota[mark]--;
      result[i] = 0;
      cleared++;
    }
    result = ordered(result, size);
    return { boxes: result, cleared: cleared };
  }

  return { ordered: ordered, damage: damage, heal: heal };
});
