// client/main.js
import './main.html';

import { ReactiveVar } from 'meteor/reactive-var';
import { FlowRouter } from 'meteor/ostrio:flow-router-extra';
import { Accounts } from 'meteor/accounts-base';
import { Template } from 'meteor/templating';
import 'meteor/accounts-ui'; 
import { Tasks } from '../lib/collections.js';


Accounts.ui.config({
  passwordSignupFields: 'USERNAME_AND_EMAIL'
});

const currentMainTemplate = new ReactiveVar('WelcomePage');

Template.MainLayout.helpers({
  main() {
    return currentMainTemplate.get();
  }
});


FlowRouter.route('/', {
  name: 'home',
  action() {
    currentMainTemplate.set('WelcomePage');
  }
});

FlowRouter.route('/tasks', {
  name: 'tasks',
  triggersEnter: [function (context, redirect) {
    if (!Meteor.userId()) {
      redirect('/');
    }
  }],
  action() {
    currentMainTemplate.set('TasksPage');
  }
});


Template.TasksPage.onCreated(function () {
  this.autorun(() => {
    this.subscribe('myTasks');
  });
});

Template.TasksPage.helpers({
  tasks() {
    return Tasks.find({}, { sort: { createdAt: -1 } });
  },
  hasTasks() {
    return Tasks.find().count() > 0;
  }
});

Template.TasksPage.events({
  'submit .js-add-task'(event) {
    event.preventDefault();

    const input = event.target.texto;
    const texto = (input.value || '').trim();

    if (!texto) {
      alert('Escribe una descripción para la tarea.');
      return;
    }

    Meteor.call('tasks.insert', texto, (error) => {
      if (error) {
        alert(`Error al crear la tarea: ${error.reason}`);
      } else {
        input.value = '';
      }
    });
  },

  'change .js-toggle-done'(event) {
    const tareaId = this._id;
    const estado = event.target.checked;

    Meteor.call('tasks.toggleCompleted', tareaId, estado, (error) => {
      if (error) {
        alert(`Error al actualizar la tarea: ${error.reason}`);
      }
    });
  },

  'click .js-delete-task'(event) {
    event.preventDefault();

    if (!confirm('¿Seguro que quieres eliminar esta tarea?')) return;

    const tareaId = this._id;

    Meteor.call('tasks.remove', tareaId, (error) => {
      if (error) {
        alert(`Error al eliminar la tarea: ${error.reason}`);
      }
    });
  }
});
