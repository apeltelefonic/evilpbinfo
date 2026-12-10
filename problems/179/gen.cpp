#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*229);
if(t==1){puts("2 3\n1 2 3\n4 5 6");return 0;}
int n=t<4?5:t==4?1:t==5?1000:1000,m=t<4?4:t==4?1000:t==5?1:1000;printf("%d %d\n",n,m);
for(int i=0;i<n;i++){for(int j=0;j<m;j++){long long x=t==9?1000000000:(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}}
