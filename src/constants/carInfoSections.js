// Drives both the read-only display cards and the per-section edit forms
// on the Car Info page. Each section is its own object on the vehicle
// (vehicle[key]) so one section can be filled in without touching the
// others. Fields already living top-level on the vehicle (brand, model,
// plate, year, color, odometer, roadTaxExpiry, insuranceExpiry) plus the
// profile fields (trim, VIN, engine number, registration date) are all
// edited together via the Edit Vehicle form instead — see VehicleForm —
// so the identification sheet has one Edit button, not two.
export const CAR_INFO_SECTIONS = [
  {
    key: 'tyres',
    title: 'Tyres & wheels',
    description: 'Sizes and pressures for your next set',
    fields: [
      { key: 'tyreSize', label: 'Tyre size', placeholder: 'e.g. 215/55 R17' },
      { key: 'frontPsi', label: 'Front tyre pressure', suffix: 'PSI', type: 'number' },
      { key: 'rearPsi', label: 'Rear tyre pressure', suffix: 'PSI', type: 'number' },
      { key: 'wheelSize', label: 'Wheel / rim size', placeholder: 'e.g. 17 x 7J' },
      { key: 'spareTyreSize', label: 'Spare tyre size' },
      { key: 'spareTyreType', label: 'Spare tyre type', placeholder: 'Full-size / Temporary' },
      { key: 'tyreBrand', label: 'Tyre brand & model (installed)' },
      { key: 'tyreInstallDate', label: 'Date installed', type: 'date' },
      { key: 'tyreInstallOdo', label: 'Mileage at installation', suffix: 'km', type: 'number' },
    ],
  },
  {
    key: 'engineSpecs',
    title: 'Engine & fluids',
    description: 'Grades and part numbers for the workshop',
    fields: [
      { key: 'engineCapacity', label: 'Engine capacity', placeholder: 'e.g. 1.8L' },
      { key: 'engineType', label: 'Engine type' },
      { key: 'fuelType', label: 'Fuel type', placeholder: 'Petrol / Diesel / Hybrid' },
      { key: 'transmission', label: 'Transmission type' },
      { key: 'oilGrade', label: 'Engine oil grade', placeholder: 'e.g. 0W-20' },
      { key: 'oilCapacity', label: 'Engine oil capacity', suffix: 'L' },
      { key: 'coolantSpec', label: 'Coolant specification' },
      { key: 'brakeFluidSpec', label: 'Brake fluid specification' },
      { key: 'batterySpec', label: 'Battery specification' },
      { key: 'airFilterPartNo', label: 'Air filter part number' },
      { key: 'cabinFilterPartNo', label: 'Cabin filter part number' },
    ],
  },
  {
    key: 'documents',
    title: 'Documents & expiry',
    description: 'Policy details, inspection date and photos',
    note: 'Road tax and insurance dates are set under Edit vehicle.',
    fields: [
      { key: 'insuranceProvider', label: 'Insurance provider' },
      { key: 'insurancePolicyNumber', label: 'Insurance policy number' },
      { key: 'inspectionExpiry', label: 'Vehicle inspection expiry', type: 'date' },
    ],
    hasAttachments: true,
  },
  {
    key: 'parts',
    title: 'Parts & components',
    description: 'What’s fitted now, and what fits',
    fields: [
      { key: 'batteryBrand', label: 'Battery brand & model' },
      { key: 'batterySize', label: 'Battery size' },
      { key: 'batteryInstallDate', label: 'Battery installation date', type: 'date' },
      { key: 'wiperBladeSize', label: 'Wiper blade sizes' },
      { key: 'headlightBulbType', label: 'Headlight bulb type' },
      { key: 'sparkPlugSpec', label: 'Spark plug specification' },
      { key: 'brakePadPartNo', label: 'Brake pad part number' },
      { key: 'brakeDiscPartNo', label: 'Brake disc part number' },
      { key: 'customParts', label: 'Other custom parts & accessories', multiline: true },
    ],
  },
  {
    key: 'ownership',
    title: 'Ownership & notes',
    description: 'Purchase, warranty, workshop and notes',
    fields: [
      { key: 'purchaseDate', label: 'Purchase date', type: 'date' },
      { key: 'purchasePrice', label: 'Purchase price', suffix: 'RM', type: 'number' },
      { key: 'previousOwner', label: 'Previous owner / purchase source' },
      { key: 'warrantyDetails', label: 'Warranty details' },
      { key: 'warrantyExpiry', label: 'Warranty expiry', type: 'date' },
      { key: 'preferredWorkshop', label: 'Preferred workshop' },
      { key: 'workshopContact', label: 'Workshop contact number' },
      { key: 'modifications', label: 'Modifications / accessories', multiline: true },
      { key: 'notes', label: 'General notes', multiline: true },
    ],
  },
];
