---
title: "08. Loop"
published: 2023-01-30
description: "v-for"
tags: ["Vue.js"]
category: "Vue.js"
draft: false
---

## v-for

```html
<template>
    <div class="hello">
        <ul>
            <li v-for="(item, index) in items" v-bind:key="item.name">
                {{index}}:{{item.name}}, {{item.age}}
            </li>
        </ul>
    </div>
</template>

<script>
    export default {
      name: "HelloWorld",
      data() {
        return {
          items:[
            {name:'red', age: 15},
            {name:'blue', age: 29},
            {name:'green', age: 32}
          ]
        };
      },
    };
</script>
```
