import {readFileSync} from 'node:fs'
import {overlay} from './refresh.mjs'
const {data:original,pages,at}=JSON.parse(readFileSync('.build/public.json','utf8'))
export {pages,at}
export const data=process.argv.includes('--final')&&process.env.UN_SITE_DATA
 ?overlay(original,process.env.UN_SITE_DATA):original
