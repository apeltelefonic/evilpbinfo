#include <cstdio>
long long sp(long long x){if(x==1)return 0;long long s=1;for(long long d=2;d*d<=x;d++)if(x%d==0){s+=d;if(d!=x/d)s+=x/d;}return s;}
int main(){int q;scanf("%d",&q);while(q--){long long a,b;scanf("%lld %lld",&a,&b);puts(sp(a)==b&&sp(b)==a?"DA":"NU");}}
