#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*647);
if(t==1){puts("4\n3\n7 4\n2 4 6\n8 5 9 3");return 0;}
if(t==2){puts("1\n-5");return 0;}
int n=t<5?8:1000;printf("%d\n",n);
for(int i=0;i<n;i++){for(int j=0;j<=i;j++)printf("%d ",t==5?1000000:t==6?-1000000:(int)(r()%2000001)-1000000);puts("");}}
