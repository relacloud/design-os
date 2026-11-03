import { PageNodeMeta } from './node-meta';
export interface PageNode { 
	id:string; 
	type:string; 
	props:Record<string,unknown>; 
	meta?:PageNodeMeta; 
	children:PageNode[];
}