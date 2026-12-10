#include <cstdio>
int main(){int n;scanf("%d",&n);long long e=0,o=0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);if(x&1)o++;else e++;}printf("%lld\n",e*(e-1)/2+o*(o-1)/2);}
