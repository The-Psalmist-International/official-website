// The church's location, as pinned on the contact page map. Reuse these so every
// "directions" link opens the same place as the embedded map.
export const churchMapQuery = 'Church of the Martyrs Mountain of Light Auditorium Adjiringanor East Legon Accra Ghana';
export const churchMapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(churchMapQuery)}&output=embed`;
export const churchDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(churchMapQuery)}`;
