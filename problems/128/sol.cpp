#include <cstdio>
int main(){long long a,b,r,x,y;scanf("%lld %lld %lld %lld %lld",&a,&b,&r,&x,&y);long long d=(x-a)*(x-a)+(y-b)*(y-b);puts(d<r*r?"INTERIOR":d==r*r?"PE CERC":"EXTERIOR");}
