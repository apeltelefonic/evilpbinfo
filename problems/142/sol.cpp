#include <cstdio>
int main(){long long n;scanf("%lld",&n);int f[10]={0};do{f[n%10]++;n/=10;}while(n);for(int d=9;d>=0;d--)if(f[d]){printf("%d %d\n",d,f[d]);break;}}
