#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*331);
if(t==1){puts("2\n1203 99");return 0;}
int q=t<4?50:100000;printf("%d\n",q);
for(int i=0;i<q;i++){long long x;if(t==2)x=i+1;else if(t==3)x=999999999999999999LL-i;else if(t==4)x=1000000000000000000LL;else x=r()%1000000000000000000LL+1;printf("%lld ",x);}puts("");}
