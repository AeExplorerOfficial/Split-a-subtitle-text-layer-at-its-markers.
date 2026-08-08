function splitTextLayerAtMarkers() {
    app.beginUndoGroup("Split Text Layer at Markers");

    var comp = app.project.activeItem;
    if (!(comp instanceof CompItem)) {
        alert("select a composition");
        app.endUndoGroup();
        return;
    }

    var layer = comp.selectedLayers[0];
    if (!(layer instanceof TextLayer)) {
        alert("select a text layer");
        app.endUndoGroup();
        return;
    }

    var markers = layer.property("Marker");
    if (markers.numKeys < 1) {
        alert("there are not any markers");
        app.endUndoGroup();
        return;
    }

    var textProp = layer.property("Source Text");
    var anchorPointProp = layer.property("Anchor Point");

    var texts = [];
    for (var i = 1; i <= markers.numKeys; i++) {
        var markerTime = markers.keyTime(i);
        texts.push({
            time: markerTime,
            text: textProp.valueAtTime(markerTime, false)
        });
    }

    for (var i = 1; i <= markers.numKeys; i++) {
        var markerTime = markers.keyTime(i);

        var newLayer = layer.duplicate();
        newLayer.inPoint = markerTime;

        if (i < markers.numKeys) {
            newLayer.outPoint = markers.keyTime(i + 1);
        } else {
            newLayer.outPoint = layer.outPoint;
        }

        newLayer.property("Source Text").setValueAtTime(markerTime, texts[i-1].text);

        var newTextProp = newLayer.property("Source Text");
        if (newTextProp.numKeys > 0) {
            for (var j = newTextProp.numKeys; j > 0; j--) {
                newTextProp.removeKey(j);
            }
        }

        var newAnchorPointProp = newLayer.property("Anchor Point");
        if (newAnchorPointProp.numKeys > 0) {
            for (var k = newAnchorPointProp.numKeys; k > 0; k--) {
                newAnchorPointProp.removeKey(k);
            }
        }

        newTextProp.setValue(texts[i-1].text);

        var newMarkers = newLayer.property("Marker");
        while (newMarkers.numKeys > 0) {
            newMarkers.removeKey(1);
        }

        comp.time = markerTime;
    }

    layer.enabled = false;
    app.endUndoGroup();
}

splitTextLayerAtMarkers();
