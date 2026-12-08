import { Request } from '@domain/@shared/request';
import type { Service } from '@domain/@shared/service.type';

import type { Person } from '../person.type';
import type { PersonBody } from './create-person.service';

type Data = { person: Person.Model };

type Response =
    | Service.DefaultResponse<Data>
    | Service.ExceptionResponse;

/**
 * @service
 * @route /people/:id
 * @http PUT
 */
export const updatePerson = (
    id: Person.Model['id'],
    body: PersonBody,
): Promise<Response> => Request.put(`/people/${id}`, body);
