import React from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

export default function MapWebView({ lat, lng }: { lat: number; lng: number }) {
  const html = `
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link
  rel="stylesheet"
  href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
/>
<style>
  html, body, #map { height: 100%; margin: 0; }
  .toggle {
    position:absolute;
    bottom:10px;
    left:10px;
    background:#111;
    color:#fff;
    padding:6px 12px;
    border-radius:20px;
    font-size:12px;
    cursor:pointer;
    z-index:999;
  }
</style>
</head>
<body>
<div id="map"></div>
<div class="toggle" onclick="toggle()">Satellite</div>

<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  var map = L.map('map').setView([${lat}, ${lng}], 16);

  var street = L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
  ).addTo(map);

  var satellite = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
  );

  var current = 'street';

  function toggle(){
    if(current === 'street'){
      map.removeLayer(street);
      map.addLayer(satellite);
      current = 'sat';
    }else{
      map.removeLayer(satellite);
      map.addLayer(street);
      current = 'street';
    }
  }

  L.marker([${lat}, ${lng}]).addTo(map)
    .bindPopup("Device Location")
    .openPopup();
</script>
</body>
</html>
`;

  return (
    <View style={{ height: 250, borderRadius: 16, overflow: 'hidden' }}>
      <WebView
        originWhitelist={['*']}
        source={{ html }}
        javaScriptEnabled
        domStorageEnabled
      />
    </View>
  );
}


