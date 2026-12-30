// A consumer's exported mongo exporter and instrumentation, named through the
// package's entry under `bundler` and `nodenext`.
import { instrumentMongo, mongoExporter } from '@softistx/telemetry-mongo';
import { MongoClient } from 'mongodb';

export const client = new MongoClient('mongodb://localhost', {
	monitorCommands: true,
});

export const exporter = () => mongoExporter({ db: client.db('logs') });

export const instrumentation = () => instrumentMongo(client);
