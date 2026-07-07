/**
 * All the "who gets how much money" logic lives here in one place, so it's
 * never duplicated across controllers and never quietly drifts out of sync.
 *
 * Business rule (as given in the assignment):
 *   - booking amount < 25,000  -> platform commission = 30%
 *   - booking amount >= 25,000 -> platform commission = 25%
 *
 * NOTE: the threshold and rates are pulled out as constants on purpose.
 * If the business ever changes the slab, this is the only file to touch.
 */

const COMMISSION_THRESHOLD = 25000;
const LOWER_SLAB_RATE = 0.3; // 30%
const HIGHER_SLAB_RATE = 0.25; // 25%

const getCommissionRate = (bookingAmount) => {
  if (bookingAmount >= COMMISSION_THRESHOLD) {
    return HIGHER_SLAB_RATE;
  }
  return LOWER_SLAB_RATE;
};

/**
 * @param {number} pricePerNight
 * @param {number} numberOfNights
 * @returns {{bookingAmount:number, commissionRate:number, platformCommission:number, ownerEarning:number}}
 */
const calculateBookingSplit = (pricePerNight, numberOfNights) => {
  const bookingAmount = Number((pricePerNight * numberOfNights).toFixed(2));
  const commissionRate = getCommissionRate(bookingAmount);
  const platformCommission = Number((bookingAmount * commissionRate).toFixed(2));
  const ownerEarning = Number((bookingAmount - platformCommission).toFixed(2));

  return { bookingAmount, commissionRate, platformCommission, ownerEarning };
};

module.exports = {
  COMMISSION_THRESHOLD,
  LOWER_SLAB_RATE,
  HIGHER_SLAB_RATE,
  getCommissionRate,
  calculateBookingSplit,
};
