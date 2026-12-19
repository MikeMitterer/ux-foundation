/**
 * Adresse des Repos — aus der package.json, dort steht sie ohnehin.
 *
 * Eine Stelle für Statuszeile und Beispiele im Schaufenster; eine zweite
 * Herleitung liefe beim nächsten Umzug des Repos auseinander.
 */
import packageJson from '../../package.json'

export const REPOSITORY_URL = packageJson.repository.url.replace(/^git\+/, '').replace(/\.git$/, '')
