// server/main.js

import { Tasks } from '../lib/collections.js'; 

Meteor.startup(() => {
  Meteor.publish('myTasks', function () {
    if (!this.userId) {
      return this.ready();
    }

    return Tasks.find(
      { ownerId: this.userId },
      { sort: { createdAt: -1 } }
    );
  });
});
