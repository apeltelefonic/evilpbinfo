#include <cstdio>
int main(){int q;scanf("%d",&q);while(q--){long long a,b,c,d,e,f;scanf("%lld %lld %lld %lld %lld %lld",&a,&b,&c,&d,&e,&f);long long x=(c-a)*(f-b)-(d-b)*(e-a);puts(x>0?"STANGA":x<0?"DREAPTA":"COLINIAR");}}
