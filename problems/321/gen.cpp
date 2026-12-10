#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1123);
if(t==1){puts("3 4\n-1 2 -1 -4\n-8 3 4 -2\n3 8 10 1");return 0;}
if(t==2){puts("1 1\n-5");return 0;}
int n=t<5?6:300,m=t<5?7:300;if(t==5)n=1;printf("%d %d\n",n,m);
for(int i=0;i<n;i++){for(int j=0;j<m;j++){long long x=t==6?-(long long)(r()%1000000)-1:t==7?1000000:(long long)(r()%2000001)-1000000;if(t==8)x=(long long)(r()%2001)-1000+((i>100&&i<200&&j>50&&j<250)?400:-400);printf("%lld ",x);}puts("");}}
