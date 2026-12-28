// Field definitions for the generic content manager. [key, label, type, required]
const lines = (key, label) => [key, `${label} (one per line)`, 'lines'];
const list = (key, label) => [key, `${label} (comma separated)`, 'list'];

const basics = [['name', 'Name', 'text', true], ['city', 'City', 'text', true], ['state', 'State', 'text', true]];
const geo = [['location.lat', 'Latitude', 'number'], ['location.lng', 'Longitude', 'number']];
const text = [['shortDescription', 'Short description', 'textarea'], ['description', 'Description', 'textarea']];
const flags = [['sampleRating', 'Sample rating (0–5)', 'number'], ['isSample', 'Label as sample data', 'checkbox']];
const parent = ['destination', 'Destination', 'destination'];

export default {
  destinations: {
    title: 'Destinations', singular: 'destination', column: ['Budget', (i) => `₹${i.price}`],
    fields: [...basics, list('categories', 'Categories'), ['price', 'Estimated budget (₹)', 'number'], ['bestTime', 'Best time to visit'], ...geo, ...text, lines('thingsToDo', 'Things to do'), lines('travelInfo', 'Local travel information'), lines('tips', 'Travel tips'), lines('shopping', 'Shopping places'), ...flags],
  },
  hotels: {
    title: 'Hotels', singular: 'hotel', column: ['Per night', (i) => `₹${i.price}`],
    fields: [...basics, parent, ['type', 'Hotel type'], ['stars', 'Stars (1–5)', 'number'], ['price', 'Price per night (₹)', 'number'], list('amenities', 'Amenities'), ['address', 'Address'], ['phone', 'Phone'], ['email', 'Email'], ...geo, ...text, ...flags],
  },
  restaurants: {
    title: 'Restaurants', singular: 'restaurant', column: ['Cuisine', (i) => i.cuisines?.join(', ')],
    fields: [...basics, parent, list('cuisines', 'Cuisines'), ['vegetarian', 'Pure vegetarian', 'checkbox'], ['openingHours', 'Opening hours'], ['price', 'Price for two (₹)', 'number'], ['address', 'Address'], ['phone', 'Phone'], ...geo, ...text, ...flags],
  },
  attractions: {
    title: 'Attractions', singular: 'attraction', column: ['Type', (i) => i.type],
    fields: [...basics, parent, ['type', 'Type'], ['duration', 'Typical duration'], ['price', 'Entry fee (₹)', 'number'], ['address', 'Address'], ...geo, ...text, ...flags],
  },
  blogs: {
    title: 'Blogs', singular: 'article', column: ['Category', (i) => i.category],
    fields: [['name', 'Title', 'text', true], ['category', 'Category'], ['shortDescription', 'Summary', 'textarea'], ['content', 'Article text', 'textarea', true], ['isSample', 'Label as sample data', 'checkbox']],
  },
};
