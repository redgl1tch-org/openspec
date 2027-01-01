<% if (moduleName) { -%>
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { <%= facadeClass %> } from '../../modules/<%= moduleName %>';
<% } else { -%>
import { ChangeDetectionStrategy, Component } from '@angular/core';
<% } -%>

@Component({
  selector: 'app-<%= name %>-page',
  templateUrl: './<%= name %>.page.html',
  styleUrl: './<%= name %>.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class <%= pageClass %> {
<% if (moduleName) { -%>
  private readonly <%= moduleCamel %> = inject(<%= facadeClass %>);
<% } -%>
}
