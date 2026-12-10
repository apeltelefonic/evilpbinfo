#include <cstdio>
int main(){int n;scanf("%d",&n);long long m=0,x;int c=0;for(int i=0;i<n;i++){scanf("%lld",&x);if(!i||x>m){m=x;c++;}}printf("%d\n",c);}
