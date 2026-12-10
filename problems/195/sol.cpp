#include <cstdio>
bool prim(long long x){if(x<2)return false;for(long long d=2;d*d<=x;d++)if(x%d==0)return false;return true;}
bool sp(long long x){while(x){if(!prim(x))return false;x/=10;}return true;}
int main(){int n,c=0;scanf("%d",&n);while(n--){long long x;scanf("%lld",&x);if(sp(x))c++;}printf("%d\n",c);}
