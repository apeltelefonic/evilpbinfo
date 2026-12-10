#include <cstdio>
int main(){int q;scanf("%d",&q);long long v[]={500,200,100,50,10,5,1};while(q--){long long s,c=0;scanf("%lld",&s);for(long long x:v){c+=s/x;s%=x;}printf("%lld ",c);}puts("");}
