const images: Record<string, number> = {
  breath: require('../../assets/images/exercises/breath.jpg'),
  neckSide: require('../../assets/images/exercises/neckSide.jpg'),
  neckTurn: require('../../assets/images/exercises/neckTurn.jpg'),
  neckIso: require('../../assets/images/exercises/neckIso.jpg'),
  trap: require('../../assets/images/exercises/trap.jpg'),
  pec: require('../../assets/images/exercises/pec.jpg'),
  rearDelt: require('../../assets/images/exercises/rearDelt.jpg'),
  squeeze: require('../../assets/images/exercises/squeeze.jpg'),
  band: require('../../assets/images/exercises/band.jpg'),
  bandPull: require('../../assets/images/exercises/bandPull.jpg'),
  bandIr: require('../../assets/images/exercises/bandIr.jpg'),
  prone: require('../../assets/images/exercises/prone.jpg'),
  wall: require('../../assets/images/exercises/wall.jpg'),
  wty: require('../../assets/images/exercises/wty.jpg'),
  plank: require('../../assets/images/exercises/plank.jpg'),
  nerve: require('../../assets/images/exercises/nerve.jpg'),
  lowBack: require('../../assets/images/exercises/lowBack.jpg'),
  knee: require('../../assets/images/exercises/knee.jpg'),
  // Lower-back extras without flyer photos keep prior stills.
  pigeon: require('../../assets/images/exercises/pigeon.jpg'),
  deepSquat: require('../../assets/images/exercises/deepSquat.jpg'),
  hamstring: require('../../assets/images/exercises/hamstring.jpg'),
  lat: require('../../assets/images/exercises/lat.jpg'),
  forearm: require('../../assets/images/exercises/forearm.jpg'),
  couch: require('../../assets/images/exercises/couch.jpg'),
  frog: require('../../assets/images/exercises/frog.jpg'),
  hyper: require('../../assets/images/exercises/hyper.jpg'),
  wheel: require('../../assets/images/exercises/wheel.jpg'),
  hang: require('../../assets/images/exercises/hang.jpg'),
};

export function poseImage(name: string): number | undefined {
  return images[name];
}
