#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(){int n;cin>>n;int k=1,c=0;for(int i=0;i<n;i++){printf("%d%c",k,i+1<n?' ':'\n');if(++c==k){k++;c=0;}}}
