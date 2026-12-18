// Each entry must match one sourced room and carry its own observed layout.
// Shared furniture components do not make another classroom model available.
import {getSouth1103Info,buildSouth1103} from './south1103.js';
import {getSouth1205Info,buildSouth1205} from './south1205.js';
import {getSouth1101Info,buildSouth1101} from './south1101.js';
import {getSouth4102Info,buildSouth4102} from './south4102.js';
import {getSouth3103Info,buildSouth3103} from './south3103.js';
import {getSouth3106Info,buildSouth3106} from './south3106.js';
import {getNorth1103Info,buildNorth1103} from './north1103.js';
import {getNorth1105Info,buildNorth1105} from './north1105.js';
import {getNorth1203Info,buildNorth1203} from './north1203.js';
import {getNorth1202Info,buildNorth1202} from './north1202.js';
export const additionalClassroomModels=[
 {info:getSouth1101Info,build:buildSouth1101},
 {info:getSouth1103Info,build:buildSouth1103},
 {info:getSouth1205Info,build:buildSouth1205},
 {info:getSouth4102Info,build:buildSouth4102},
 {info:getSouth3103Info,build:buildSouth3103},
 {info:getSouth3106Info,build:buildSouth3106},
 {info:getNorth1103Info,build:buildNorth1103},
 {info:getNorth1105Info,build:buildNorth1105},
 {info:getNorth1202Info,build:buildNorth1202},
 {info:getNorth1203Info,build:buildNorth1203}
];
