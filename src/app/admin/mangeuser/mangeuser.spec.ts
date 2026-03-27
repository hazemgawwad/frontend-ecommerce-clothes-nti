import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Mangeuser } from './mangeuser';

describe('Mangeuser', () => {
  let component: Mangeuser;
  let fixture: ComponentFixture<Mangeuser>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Mangeuser],
    }).compileComponents();

    fixture = TestBed.createComponent(Mangeuser);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
