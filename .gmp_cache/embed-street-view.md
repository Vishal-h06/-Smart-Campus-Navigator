# Embed a Standard Google Street View into an Iframe

The Maps Embed API allows you to place an interactive Street View panorama on
your web page using a simple HTTP request inside an HTML `<iframe>` element. No
JavaScript is required to render the basic panorama, though you can dynamically
construct and inject the iframe using JavaScript if needed.

> **Billing Note:** All Maps Embed API requests are available at no charge with
> unlimited usage, though a valid API key from a Google Cloud project with the
> Maps Embed API enabled is still required.

--------------------------------------------------------------------------------

## Endpoint and Mode

To embed a Street View panorama, use the `streetview` map mode in your iframe
`src` URL:

```http
https://www.google.com/maps/embed/v1/streetview?key=YOUR_API_KEY&PARAMETERS&solution_id=gmp_git_agentskills_v1
```

--------------------------------------------------------------------------------

## Parameters

When using the `streetview` mode, you must provide **either** the `location`
parameter **or** the `pano` parameter (or both).

### Required Parameters

| Parameter       | Description               | Example                        |
| :-------------- | :------------------------ | :----------------------------- |
| `key`           | Your Google Maps Platform | `key=YOUR_API_KEY`             |
:                 : API key.                  :                                :
| `location`      | Accepts a comma-separated | `location=46.414382,10.013988` |
: *(Conditional)* : latitude and longitude    :                                :
:                 : value. The API will       :                                :
:                 : display the panorama      :                                :
:                 : photographed closest to   :                                :
:                 : this location. Required   :                                :
:                 : if `pano` is not          :                                :
:                 : specified.                :                                :
| `pano`          | A specific Panorama ID.   | `pano=tu510ie_z4ptBZYo2BGEJg`  |
: *(Conditional)* : Required if `location` is :                                :
:                 : not specified. If you     :                                :
:                 : specify both `location`   :                                :
:                 : and `pano`, the `pano` ID :                                :
:                 : takes precedence, and     :                                :
:                 : `location` is used only   :                                :
:                 : as a fallback if the      :                                :
:                 : `pano` ID is not found.   :                                :

### Optional Parameters

| Parameter  | Description                    | Valid Values / Default         |
| :--------- | :----------------------------- | :----------------------------- |
| `heading`  | Indicates the compass heading  | `-180` to `360` (Default: `0`) |
:            : of the camera in degrees       :                                :
:            : clockwise from North.          :                                :
| `pitch`    | Specifies the angle, up or     | `-90` to `90` (Default: `0`)   |
:            : down, of the camera. Positive  :                                :
:            : values angle the camera up;    :                                :
:            : negative values angle the      :                                :
:            : camera down.                   :                                :
| `fov`      | Determines the horizontal      | `10` to `100` (Default: `90`)  |
:            : field of view of the image. It :                                :
:            : defaults to `90` and can be    :                                :
:            : reduced to zoom in, or         :                                :
:            : increased to zoom out.         :                                :
| `language` | Defines the language to use    | Language code (e.g., `en`,     |
:            : for UI elements and labels.    : `es`, `fr`)                    :
| `region`   | Defines the appropriate        | 2-character ccTLD region code  |
:            : borders and labels to display, : (e.g., `US`, `GB`)             :
:            : based on geopolitical          :                                :
:            : sensitivities.                 :                                :

--------------------------------------------------------------------------------

## Code Examples

### 1. Standard HTML Iframe (Static)

You can directly embed the `<iframe>` into your HTML markup. Ensure that you
include recommended attributes like `loading="lazy"`, `allowfullscreen`, and
`referrerpolicy="strict-origin-when-cross-origin"`.

```html
<iframe
  width="600"
  height="450"
  style="border:0"
  loading="lazy"
  allowfullscreen
  referrerpolicy="strict-origin-when-cross-origin"
  src="https://www.google.com/maps/embed/v1/streetview?key=YOUR_API_KEY&location=46.414382,10.013988&heading=210&pitch=10&fov=35&solution_id=gmp_git_agentskills_v1">
</iframe>
```

### 2. Dynamic Injection via JavaScript

If your application manages state or coordinates dynamically in JavaScript, you
can construct the URL using `URLSearchParams` and inject the `<iframe>` into a
container element.

```javascript
/**
 * Dynamically creates and embeds a Google Street View iframe.
 *
 * @param {string} containerId - The DOM ID of the container element.
 * @param {object} config - Configuration options for the Street View embed.
 * @param {string} config.apiKey - Your Google Maps API Key.
 * @param {string} [config.location] - Lat/Lng string (e.g., "46.414382,10.013988").
 * @param {string} [config.pano] - Specific Street View Panorama ID.
 * @param {number} [config.heading=0] - Camera compass heading (-180 to 360).
 * @param {number} [config.pitch=0] - Camera vertical angle (-90 to 90).
 * @param {number} [config.fov=90] - Field of view / zoom level (10 to 100).
 */
function embedStreetView(containerId, config) {
  const container = document.getElementById(containerId);
  if (!container) {
    console.error(`Container with ID "${containerId}" not found.`);
    return;
  }

  if (!config.location && !config.pano) {
    console.error('Maps Embed API (streetview) requires either a "location" or "pano" parameter.');
    return;
  }

  // Construct URL parameters safely
  const params = new URLSearchParams({
    key: config.apiKey,
    solution_id: 'gmp_git_agentskills_v1'
  });

  if (config.location) params.append('location', config.location);
  if (config.pano) params.append('pano', config.pano);
  if (config.heading !== undefined) params.append('heading', config.heading.toString());
  if (config.pitch !== undefined) params.append('pitch', config.pitch.toString());
  if (config.fov !== undefined) params.append('fov', config.fov.toString());

  // Create and configure the iframe element
  const iframe = document.createElement('iframe');
  iframe.width = '600';
  iframe.height = '450';
  iframe.style.border = '0';
  iframe.loading = 'lazy';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  iframe.src = `https://www.google.com/maps/embed/v1/streetview?${params.toString()}`;

  // Clear previous content and mount the iframe
  container.innerHTML = '';
  container.appendChild(iframe);
}

// Example Usage:
embedStreetView('streetview-container', {
  apiKey: 'YOUR_API_KEY',
  location: '48.858370,2.294481', // Eiffel Tower
  heading: 160,
  pitch: 20,
  fov: 80
});
```

--------------------------------------------------------------------------------

## Important Nuances & Troubleshooting

*   **Imagery Sources:** Street View imagery comes from two sources: Google
    (non-public developer-controlled imagery) and the public (UGC, or public
    user-generated content). There is no parameter or mechanism to filter or
    restrict one source of Street View imagery over the other.
*   **URL Encoding:** Always ensure parameter values are properly URL-encoded
    (e.g., no unescaped spaces around commas in `location=46.414382,10.013988`).
    Using JavaScript's `URLSearchParams` handles encoding automatically.
*   **Referrer Policy:** Modern browsers may block or restrict API key
    validation if the HTTP referrer is stripped. Always include
    `referrerpolicy="strict-origin-when-cross-origin"` on the `<iframe>` tag,
    especially if your API key is restricted by HTTP referrers in the Google
    Cloud Console.
