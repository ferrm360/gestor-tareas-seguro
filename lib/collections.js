// lib/collections.js

import { Meteor } from 'meteor/meteor';
import { Mongo } from 'meteor/mongo';
import { check } from 'meteor/check';

export const Tasks = new Mongo.Collection('tasks');

Meteor.methods({
  'tasks.insert': async function (texto) {
    if (!this.userId) {
      throw new Meteor.Error(
        'not-authorized',
        'Debes iniciar sesión para crear una tarea.'
      );
    }

    check(texto, String);

    const taskId = await Tasks.insertAsync({
      texto,
      ownerId: this.userId,
      createdAt: new Date(),
      completada: false
    });

    return taskId;
  },

  'tasks.toggleCompleted': async function (taskId, estado) {
    if (!this.userId) {
      throw new Meteor.Error(
        'not-authorized',
        'Debes iniciar sesión para modificar una tarea.'
      );
    }

    check(taskId, String);
    check(estado, Boolean);

    const tarea = await Tasks.findOneAsync(taskId);

    if (!tarea || tarea.ownerId !== this.userId) {
      throw new Meteor.Error(
        'not-allowed',
        'No puedes modificar tareas que no son tuyas.'
      );
    }

    await Tasks.updateAsync(taskId, {
      $set: { completada: estado }
    });
  },

  'tasks.remove': async function (taskId) {
    if (!this.userId) {
      throw new Meteor.Error(
        'not-authorized',
        'Debes iniciar sesión para eliminar una tarea.'
      );
    }

    check(taskId, String);

    const tarea = await Tasks.findOneAsync(taskId);

    if (!tarea || tarea.ownerId !== this.userId) {
      throw new Meteor.Error(
        'not-allowed',
        'No puedes eliminar tareas que no son tuyas.'
      );
    }

    await Tasks.removeAsync(taskId);
  }
});
