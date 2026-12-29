// One byte in a parked car is enough to reconstruct every body and paint pair.
// Leaving this field out preserves the original save and room formats.
export const styles = ['Tourer', 'Camper', 'Pickup', 'Coupe'];
export const paints = ['Cream', 'Honey', 'Lagoon', 'Clementine', 'Cherry', 'Heather', 'Pear', 'Sky'];
export const enamel = [0xffedc6, 0xffc704, 0x33aaa0, 0xff773f, 0xdd4b38, 0xa579bd, 0x81b75d, 0x80aadb];
export const factory = [0, 1, 10, 27, 20, 5, 14, 23];
export const skinOK = (value) => Number.isInteger(value) && value >= 0 && value < styles.length * 8;
export const nameOf = (skin) => paints[skin % 8] + ' ' + styles[skin >> 3];
