#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*83);
if(t==1){puts("5\n1 3 3 2 5");return 0;}
if(t==2){puts("1\n0");return 0;}
int n=t<5?20:100000;printf("%d\n",n);
for(int i=1;i<=n;i++){long long x;if(t==5)x=i;else if(t<8)x=r()%3?i:r()%n+1;else x=r()%1000000001;printf("%lld ",x);}puts("");}
