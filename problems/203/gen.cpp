#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*373);
if(t==1){puts("5\n3 9 -2 9 4");return 0;}
if(t==2){puts("1\n-1000000000");return 0;}
int n=t<5?20:1000000;printf("%d\n",n);
for(int i=0;i<n;i++)printf("%lld ",t==5?7LL:(long long)(r()%2000000001)-1000000000);puts("");}
